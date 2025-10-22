const DEV_PROXY = '/api';
const API_BASE = import.meta.env.DEV ? DEV_PROXY : (import.meta.env.VITE_API_BASE_URL || 'https://only-part-production-ad68.up.railway.app/api');

/**
 * Check API health by trying /health then /ping with a timeout.
 * Logs result and returns boolean (true if reachable).
 */
export async function checkApiHealth(timeout = 5000) {
  const endpoints = ['/health', '/ping'];
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);

  try {
    for (const ep of endpoints) {
      try {
        const res = await fetch(`${API_BASE}${ep}`, { method: 'GET', signal: controller.signal, cache: 'no-store' });
        if (res && res.ok) {
          console.log('✅ API is reachable', `${API_BASE}${ep}`);
          clearTimeout(id);
          return true;
        }
      } catch (e) {
        // try next endpoint
      }
    }
    console.error('❌ API is not reachable', API_BASE);
    clearTimeout(id);
    return false;
  } catch (err) {
    console.error('❌ API is not reachable', API_BASE, err && err.message ? err.message : err);
    clearTimeout(id);
    return false;
  }
}

export default checkApiHealth;
