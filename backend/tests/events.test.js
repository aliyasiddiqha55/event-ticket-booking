
require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const app = require('../src/app');

const validEvent = {
  eventCode: `EVT-${Date.now()}`,
  name: 'Tech Conference',
  venue: 'Hyderabad Convention Centre',
  category: 'Technology',
  dateTime: '2027-06-15T10:00:00.000Z',
  ticketPrice: 500,
  seatsAvailable: 100
};

const createToken = (role) =>
  jwt.sign(
    { userId: 'test-user', role },
    process.env.JWT_SECRET
  );

describe('Create Event', () => {
  it('should reject event creation without authentication', async () => {
    const response = await request(app)
      .post('/api/events')
      .send(validEvent);

    expect(response.statusCode).toBe(401);
  });

  it('should reject event creation by a regular user', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('USER')}`)
      .send(validEvent);

    expect(response.statusCode).toBe(403);
  });

  it('should allow an admin to create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('ADMIN')}`)
      .send(validEvent);

    expect(response.statusCode).toBe(201);
    expect(response.body.event.name).toBe(validEvent.name);
    expect(response.body.event.eventCode).toBe(validEvent.eventCode);
  });

  it('should reject duplicate event codes', async () => {
    const token = createToken('ADMIN');
    const event = {
      ...validEvent,
      eventCode: `DUP-${Date.now()}`
    };

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(event);

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${token}`)
      .send(event);

    expect(response.statusCode).toBe(409);
  });

  it('should reject events with missing required fields', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('ADMIN')}`)
      .send({ name: 'Incomplete Event' });

    expect(response.statusCode).toBe(400);
  });
});
describe('Get Upcoming Events', () => {
  it('should reject requests without authentication', async () => {
    const response = await request(app).get('/api/events');

    expect(response.statusCode).toBe(401);
  });

  it('should allow authenticated users to view upcoming events', async () => {
    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body.events)).toBe(true);
  });

  it('should allow admins to view upcoming events', async () => {
    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${createToken('ADMIN')}`);

    expect(response.statusCode).toBe(200);
  });
});
