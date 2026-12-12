
require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

describe('My Bookings', () => {
  let user;
  let anotherUser;
  let token;
  let event;
  let anotherEvent;

  beforeAll(async () => {
    user = await prisma.user.create({
      data: {
        name: 'Booking User',
        email: `mybooking-${randomUUID()}@test.com`,
        password: 'testpassword',
      },
    });

    anotherUser = await prisma.user.create({
      data: {
        name: 'Another User',
        email: `another-${randomUUID()}@test.com`,
        password: 'testpassword',
      },
    });

    token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    event = await prisma.event.create({
      data: {
        eventCode: `MYBOOK-${randomUUID()}`,
        name: 'My Test Concert',
        venue: 'Hyderabad',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        seatsAvailable: 20,
      },
    });

    anotherEvent = await prisma.event.create({
      data: {
        eventCode: `MYBOOK-${randomUUID()}`,
        name: 'Another Test Concert',
        venue: 'Mumbai',
        category: 'Music',
        dateTime: new Date(Date.now() + 172800000),
        ticketPrice: 700,
        seatsAvailable: 30,
      },
    });

    await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 1000,
      },
    });

    await prisma.booking.create({
      data: {
        userId: anotherUser.id,
        eventId: anotherEvent.id,
        tickets: 3,
        totalPrice: 2100,
      },
    });
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: {
        userId: { in: [user.id, anotherUser.id] },
      },
    });

    await prisma.event.deleteMany({
      where: {
        id: { in: [event.id, anotherEvent.id] },
      },
    });

    await prisma.user.deleteMany({
      where: {
        id: { in: [user.id, anotherUser.id] },
      },
    });

    await prisma.$disconnect();
  });

  test('should return 401 when user is not authenticated', async () => {
    const response = await request(app)
      .get('/api/bookings/me');

    expect(response.statusCode).toBe(401);
  });

  test('should return only bookings belonging to logged-in user', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].event.name)
      .toBe('My Test Concert');
    expect(response.body.bookings[0].tickets).toBe(2);
    expect(response.body.bookings[0].totalPrice).toBe(1000);
  });

  test('should include event details in booking response', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    const booking = response.body.bookings[0];

    expect(booking.event).toHaveProperty('name');
    expect(booking.event).toHaveProperty('venue');
    expect(booking.event).toHaveProperty('category');
    expect(booking.event).toHaveProperty('dateTime');
    expect(booking.event).toHaveProperty('ticketPrice');
  });
});
