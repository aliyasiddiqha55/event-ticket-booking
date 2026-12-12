require('dotenv').config();

const jwt = require('jsonwebtoken');
const request = require('supertest');
const express = require('express');
const authMiddleware = require('../src/middleware/auth.middleware');
const adminMiddleware = require('../src/middleware/admin.middleware');

const app = express();

app.get('/admin', authMiddleware, adminMiddleware, (req, res) => {
  res.status(200).json({ message: 'Admin access granted' });
});

describe('Admin Authorization Middleware', () => {
  it('should reject users with USER role', async () => {
    const token = jwt.sign(
      { userId: 'user-123', role: 'USER' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get('/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(403);
  });

  it('should allow users with ADMIN role', async () => {
    const token = jwt.sign(
      { userId: 'admin-123', role: 'ADMIN' },
      process.env.JWT_SECRET
    );

    const response = await request(app)
      .get('/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Admin access granted');
  });
});