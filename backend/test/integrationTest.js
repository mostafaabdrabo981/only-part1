const axios = require('axios');

const API_BASE = process.env.API_BASE || 'http://localhost:5000/api';

// helper: call /api/csrf/token to get csrf token and cookie to send back
async function getCsrf(client) {
  const r = await client.get('/csrf/token');
  const token = r.data.csrfToken;
  const setCookie = r.headers['set-cookie'] || [];
  // build Cookie header string from set-cookie (only name=value parts)
  const cookieHeader = setCookie.map(c => c.split(';')[0]).join('; ');
  return { token, cookieHeader };
}

async function run() {
  console.log('Starting integration test against', API_BASE);

  const client = axios.create({ baseURL: API_BASE, withCredentials: true });

  try {
    // 1) Health check
    const health = await axios.get(API_BASE.replace('/api','') + '/health');
    console.log('Health:', health.data);

    // 2) Test /api/auth/test
    const authTest = await client.get('/auth/test');
    console.log('/auth/test:', authTest.data.message);

    // Prepare CSRF token + cookie for subsequent mutating requests
    const { token: csrfToken, cookieHeader } = await getCsrf(client);

    // 3) Register a test user
    const testUser = {
      name: 'integration tester',
      email: `itest${Date.now()}@test.com`,
      password: 'password123',
      phone: '01000000000',
      address: 'Test Address'
    };

    const reg = await client.post('/auth/register', testUser, { headers: { 'x-csrf-token': csrfToken, Cookie: cookieHeader } });
    console.log('Register:', reg.status, reg.data.message || reg.data.success);

    // 4) Login
    const loginRes = await client.post('/auth/login', { email: testUser.email, password: testUser.password }, { headers: { 'x-csrf-token': csrfToken, Cookie: cookieHeader } });
    const token = loginRes.data?.data?.accessToken || loginRes.data?.data?.token;
    console.log('Login success, token length:', token ? token.length : 'none');

    const authHeaders = { headers: { Authorization: `Bearer ${token}`, Cookie: cookieHeader } };

    // 5) Get profile
    const profile = await client.get('/auth/profile', authHeaders);
    console.log('Profile name:', profile.data.data.user.name);

    // 6) Fetch products (public)
    const products = await client.get('/products');
    console.log('Products count (returned):', Array.isArray(products.data.data?.products) ? products.data.data.products.length : (products.data.products ? products.data.products.length : 'unknown'));

    // 7) Add first product to favorites (if exists)
    const prodList = products.data.data?.products || products.data.products || [];
    if (prodList.length > 0) {
      const p = prodList[0];
      await client.post('/favorites/add', { productId: p._id || p.id || p._id }, { headers: { 'x-csrf-token': csrfToken, Authorization: `Bearer ${token}`, Cookie: cookieHeader } });
      console.log('Added to favorites:', p._id || p.id);

      const favs = await client.get('/favorites', { headers: { Authorization: `Bearer ${token}`, Cookie: cookieHeader } });
      console.log('Favorites count:', favs.data.data?.length || favs.data.length || 0);
    } else {
      console.log('No products found — skipping favorites/cart tests');
    }

    // 8) Change password (should invalidate tokens)
    const change = await client.post('/auth/change-password', { currentPassword: testUser.password, newPassword: 'newpass123' }, { headers: { 'x-csrf-token': csrfToken, Authorization: `Bearer ${token}`, Cookie: cookieHeader } });
    console.log('Change password result:', change.data.message || change.data.success);

    // 9) Try to use old token after change-password (should be rejected)
    try {
      await client.get('/auth/profile', { headers: { Authorization: `Bearer ${token}`, Cookie: cookieHeader } });
      console.error('ERROR: old token still works after password change — token invalidation failed');
    } catch (err) {
      console.log('Old token rejected after password change (expected). Status:', err.response?.status || err.message);
    }

    console.log('Integration test completed successfully');
  } catch (err) {
    console.error('Integration test failed:', err.response ? (err.response.data || err.response.status) : err.message);
    process.exit(2);
  }
}

run();


