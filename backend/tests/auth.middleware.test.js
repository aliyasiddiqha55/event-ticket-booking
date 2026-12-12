require('dotenv').config();
const jwt = require('jsonwebtoken');
const request = require('supertest');
const express = require('express');
const authMiddleware = require('../src/middleware/auth.middleware');

const app = express();

app.get('/protected', authMiddleware, (req, res) => {
  res.status(200).json({ user: req.user });
});

describe('JWT Authentication Middleware', () => {
  it('should reject requests without a token', async () => {
    const response = await request(app).get('/protected');

    expect(response.statusCode).toBe(401);
  });

  it('should reject invalid tokens', async () => {
    const response = await request(app)
      .get('/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.statusCode).toBe(401);
  });

  it('should allow requests with a valid token', async () => {
    const token = jwt.sign(
      { userId: 'user-123', role: 'USER' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.user.userId).toBe('user-123');
  });
});