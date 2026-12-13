
require('dotenv').config();

const request = require('supertest');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('crypto');
const app = require('../src/app');
const prisma = require('../src/config/prisma');

describe('Booking Tickets', () => {
  let user;
  let token;
  let event;

  const createEvent = async (overrides = {}) => {
    return prisma.event.create({
      data: {
        eventCode: `BOOK-${randomUUID()}`,
        name: 'Booking Test Event',
        venue: 'Hyderabad',
        category: 'Music',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        seatsAvailable: 10,
        ...overrides,
      },
    });
  };

  beforeAll(async () => {
    user = await prisma.user.create({
      data: {
        name: 'Booking Tester',
        email: `booking-${randomUUID()}@test.com`,
        password: 'testpassword',
      },
    });

    token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
  });

  afterAll(async () => {
    await prisma.booking.deleteMany({
      where: { userId: user.id },
    });

    await prisma.event.deleteMany({
      where: { eventCode: { startsWith: 'BOOK-' } },
    });

    await prisma.user.delete({
      where: { id: user.id },
    });

    await prisma.$disconnect();
  });

  beforeEach(async () => {
    event = await createEvent();
  });

  afterEach(async () => {
    await prisma.booking.deleteMany({
      where: { eventId: event.id },
    });

    await prisma.event.delete({
      where: { id: event.id },
    });
  });

  test('should return 401 when user is not authenticated', async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(401);
  });

 test.each([
  0,
  -1,
  1.5
])('should reject invalid ticket count: %s without changing seats', async (tickets) => {
  const response = await request(app)
    .post(`/api/events/${event.id}/book`)
    .set('Authorization', `Bearer ${token}`)
    .send({ tickets });

  expect(response.statusCode).toBe(400);

  const updatedEvent = await prisma.event.findUnique({
    where: { id: event.id },
  });

  expect(updatedEvent.seatsAvailable).toBe(10);
});

  test('should return 404 when event does not exist', async () => {
    const response = await request(app)
      .post(`/api/events/${randomUUID()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(404);
  });

  test('should return 409 when requested tickets exceed available seats', async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 11 });

    expect(response.statusCode).toBe(409);

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });

    expect(updatedEvent.seatsAvailable).toBe(10);
  });

  test('should return 400 when booking a past event', async () => {
    const pastEvent = await createEvent({
      eventCode: `BOOK-PAST-${randomUUID()}`,
      dateTime: new Date(Date.now() - 86400000),
    });

    const response = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(400);

    await prisma.event.delete({ where: { id: pastEvent.id } });
  });

  test('should successfully book tickets and deduct available seats', async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 2 });

    expect(response.statusCode).toBe(201);
    expect(response.body.booking.tickets).toBe(2);
    expect(response.body.booking.totalPrice).toBe(1000);
    expect(response.body.booking.status).toBe('CONFIRMED');

    const updatedEvent = await prisma.event.findUnique({
      where: { id: event.id },
    });

    expect(updatedEvent.seatsAvailable).toBe(8);
  });

  test('should store the booking against the logged-in user', async () => {
    const response = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.statusCode).toBe(201);
    expect(response.body.booking.userId).toBe(user.id);
    expect(response.body.booking.eventId).toBe(event.id);
  });
  test('should store booking date and time and preserve the ticket price at booking time', async () => {
  const bookingTime = new Date();

  const response = await request(app)
    .post(`/api/events/${event.id}/book`)
    .set('Authorization', `Bearer ${token}`)
    .send({ tickets: 2 });

  expect(response.statusCode).toBe(201);

  const booking = await prisma.booking.findUnique({
    where: { id: response.body.booking.id },
  });

  expect(booking.bookedAt).toBeInstanceOf(Date);
  expect(booking.bookedAt.getTime()).toBeGreaterThanOrEqual(
    bookingTime.getTime()
  );
  expect(booking.totalPrice).toBe(1000);

  // Change event price after booking.
  await prisma.event.update({
    where: { id: event.id },
    data: { ticketPrice: 800 },
  });

  expect(booking.totalPrice).toBe(1000);
});
});
