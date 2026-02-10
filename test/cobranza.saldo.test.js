const request = require('supertest');
const app = require('../src/app');

describe('GET /cobranza/saldo', () => {
  test('returns 400 if id_empresa missing', async () => {
    const res = await request(app).get('/cobranza/saldo');
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('returns saldo JSON for existing or new empresa', async () => {
    // Use a test id (may not exist) - should return saldo: 0 or object
    const res = await request(app).get('/cobranza/saldo?id_empresa=TEST123');
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('id_empresa');
    expect(res.body).toHaveProperty('saldo');
  });
});
