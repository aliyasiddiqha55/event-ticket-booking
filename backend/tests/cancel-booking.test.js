
require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

describe('Booking Cancellation', () => {
  let user;
  let anotherUser;
  let token;
  let anotherToken;
  let event;
  let booking;
  let anotherBooking;

  beforeAll(async () => {
    user = await prisma.user.create({
      data: {
        name: 'Cancel Tester',
        email: `cancel-${randomUUID()}@test.com`,
        password: 'testpassword',
      },
    });

    anotherUser = await prisma.user.create({
      data: {
        name: 'Another Tester',
        email: `another-cancel-${randomUUID()}@test.com`,
        password: 'testpassword',
      },
    });

    token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    anotherToken = jwt.sign(
      { userId: anotherUser.id, role: anotherUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
  });

  beforeEach(async () => {
    event = await prisma.event.create({
      data: {
        eventCode: `CANCEL-${randomUUID()}`,
        name: 'Cancellation Test Event',
        venue: 'Hyderabad',
        category: 'Concert',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        seatsAvailable: 8,
      },
    });

    booking = await prisma.booking.create({
      data: {
        userId: user.id,
        eventId: event.id,
        tickets: 2,
        totalPrice: 1000,
      },
    });

    anotherBooking = await prisma.booking.create({
      data: {
        userId: anotherUser.id,
        eventId: event.id,
        tickets: 1,
        totalPrice: 500,
      },
    });
  });

  afterEach(async () => {
    await prisma.booking.deleteMany({
      where: {
        eventId: event.id,
      },
    });

    await prisma.event.delete({
      where: { id: event.id },
    });
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: {
        id: { in: [user.id, anotherUser.id] },
      },
    });

    await prisma.$disconnect();
  });

  test('should return 401 when user is not authenticated', async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`);

    expect(response.statusCode).toBe(401);
  });

  test('should return 404 when booking does not exist', async () => {
    const response = await request(app)
      .post(`/api/bookings/${randomUUID()}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(404);
  });

  test('should return 403 when another user tries to cancel booking', async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${anotherToken}`);

    expect(response.statusCode).toBe(403);
  });

  test('should successfully cancel a booking', async () => {
    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.booking.status).toBe('CANCELLED');
  });

  test('should restore seats after successful cancellation', async () => {
    await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });

    expect(updatedEvent.seatsAvailable).toBe(10);
  });

  test('should return 409 when booking is already cancelled', async () => {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'CANCELLED' },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(409);
  });

  test('should return 400 when event has already started', async () => {
    await prisma.event.update({
      where: { id: event.id },
      data: {
        dateTime: new Date(Date.now() - 86400000),
      },
    });

    const response = await request(app)
      .post(`/api/bookings/${booking.id}/cancel`)
      .set('Authorization', `Bearer ${token}`);

    expect(response.statusCode).toBe(400);
    const updatedEvent = await prisma.event.findUnique({
  where: { id: event.id },
});

expect(updatedEvent.seatsAvailable).toBe(8);
  });
});
