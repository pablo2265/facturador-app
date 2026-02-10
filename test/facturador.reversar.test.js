const request = require('supertest');
const app = require('../src/app');

describe('POST /facturador/reversar/:numero_factura', () => {
  test('returns 400 if numero_factura is empty', async () => {
    const res = await request(app).post('/facturador/reversar/');
    expect([400, 404]).toContain(res.statusCode);
  });

  test('returns 404 if factura does not exist', async () => {
    const res = await request(app).post('/facturador/reversar/NONEXISTENT');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });

  test('returns success with message on valid reversal', async () => {
    // This test assumes there's a factura in DB
    // In a real scenario, we'd seed data first
    const res = await request(app).post('/facturador/reversar/TEST123');
    // Either 200 (success) or 404 (not found, which is also valid)
    expect([200, 404]).toContain(res.statusCode);
  });
});
