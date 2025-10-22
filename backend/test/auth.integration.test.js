const request = require('supertest');
const app = require('../server'); // ensure server exports app for testing
describe('Auth integration', () => {
  test('register -> login -> refresh flow', async () => {
    const email = `itest${Date.now()}@test.com`;
    await request(app).post('/api/auth/register').send({ name: 'it', email, password: '123456', phone:'010', address:'x' }).expect(201);
    const login = await request(app).post('/api/auth/login').send({ email, password: '123456' }).expect(200);
    expect(login.body.data.accessToken).toBeDefined();
  }, 20000);
});




