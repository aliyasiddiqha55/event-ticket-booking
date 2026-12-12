const request = require('supertest');
const app = require('../src/app');

describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: `test-${Date.now()}@example.com`,
        password: 'Password123'
      });

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('message');
  });
  it('should reject missing fields', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({});

  expect(response.statusCode).toBe(400);
});

it('should reject invalid email', async () => {
  const response = await request(app)
    .post('/api/auth/register')
    .send({
      name: 'Test User',
      email: 'invalid-email',
      password: 'Password123'
    });

  expect(response.statusCode).toBe(400);
});

it('should reject duplicate email', async () => {
  const email = `duplicate-${Date.now()}@example.com`;

  await request(app).post('/api/auth/register').send({
    name: 'First User',
    email,
    password: 'Password123'
  });

  const response = await request(app).post('/api/auth/register').send({
    name: 'Second User',
    email,
    password: 'Password123'
  });

  expect(response.statusCode).toBe(409);
});
});