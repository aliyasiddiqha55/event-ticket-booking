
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
  it('should reject event codes that differ only by letter case', async () => {
  const token = createToken('ADMIN');
  const code = `CASE-${Date.now()}`;

  await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...validEvent, eventCode: code.toUpperCase() });

  const response = await request(app)
    .post('/api/events')
    .set('Authorization', `Bearer ${token}`)
    .send({ ...validEvent, eventCode: code.toLowerCase() });

  expect(response.statusCode).toBe(409);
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

describe('Search Events', () => {
  const searchEvent = {
    eventCode: `SEARCH-${Date.now()}`,
    name: 'Searchable Tech Summit',
    venue: 'Hyderabad Expo Hall',
    category: 'Technology',
    dateTime: '2027-06-15T10:00:00.000Z',
    ticketPrice: 500,
    seatsAvailable: 100
  };

  beforeAll(async () => {
    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken('ADMIN')}`)
      .send(searchEvent);
  });

  it('should reject search without authentication', async () => {
    const response = await request(app).get('/api/events/search');

    expect(response.statusCode).toBe(401);
  });

  it('should allow regular users to search events', async () => {
    const response = await request(app)
      .get('/api/events/search?name=Searchable')
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(200);
    expect(Array.isArray(response.body.events)).toBe(true);
  });

  it('should search events by name, venue and category', async () => {
    const response = await request(app)
      .get('/api/events/search?name=Searchable&venue=Hyderabad&category=Technology')
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events.length).toBeGreaterThan(0);
    expect(
  response.body.events.some(
    event => event.eventCode === searchEvent.eventCode
  )
).toBe(true);
  });

  it('should filter events by date and price range', async () => {
    const response = await request(app)
      .get('/api/events/search?dateFrom=2027-06-01&dateTo=2027-06-30&minPrice=400&maxPrice=600')
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events.length).toBeGreaterThan(0);
  });

  it('should return an empty array when no events match', async () => {
    const response = await request(app)
      .get('/api/events/search?name=NoSuchEvent12345')
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it('should reject invalid price filters', async () => {
    const response = await request(app)
      .get('/api/events/search?minPrice=abc')
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(400);
  });
});

});
//updating the event

describe('Update Event', () => {
  let eventId;
  let anotherEventCode;

  const adminToken = createToken('ADMIN');

  beforeAll(async () => {
    const firstEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `UPDATE-${Date.now()}`,
        name: 'Original Event',
        venue: 'Hyderabad',
        category: 'Technology',
        dateTime: '2027-08-15T10:00:00.000Z',
        ticketPrice: 500,
        seatsAvailable: 100
      });

    eventId = firstEvent.body.event.id;

    const secondEvent = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `ANOTHER-${Date.now()}`,
        name: 'Another Event',
        venue: 'Mumbai',
        category: 'Music',
        dateTime: '2027-09-15T10:00:00.000Z',
        ticketPrice: 800,
        seatsAvailable: 50
      });

    anotherEventCode = secondEvent.body.event.eventCode;
  });

  it('should reject updates without authentication', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .send({ name: 'Updated Event' });

    expect(response.statusCode).toBe(401);
  });

  it('should reject updates by regular users', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${createToken('USER')}`)
      .send({ name: 'Updated Event' });

    expect(response.statusCode).toBe(403);
  });

  it('should allow admins to update an event', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Tech Event' });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.name).toBe('Updated Tech Event');
  });

  it('should return 404 when the event does not exist', async () => {
    const response = await request(app)
      .put('/api/events/non-existing-event')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Event' });

    expect(response.statusCode).toBe(404);
  });

  it('should reject duplicate event codes during update', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ eventCode: anotherEventCode });

    expect(response.statusCode).toBe(409);
  });

  it('should reject invalid event details', async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ticketPrice: -100 });

    expect(response.statusCode).toBe(400);
  });
  it('should reject updating to an event code that differs only by case', async () => {
  const response = await request(app)
    .put(`/api/events/${eventId}`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ eventCode: anotherEventCode.toLowerCase() });

  expect(response.statusCode).toBe(409);
});

});
//delete the event


describe('Delete Event', () => {
  let eventId;

  const adminToken = createToken('ADMIN');

  beforeAll(async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: `DELETE-${Date.now()}`,
        name: 'Event to Delete',
        venue: 'Hyderabad',
        category: 'Technology',
        dateTime: '2027-10-15T10:00:00.000Z',
        ticketPrice: 500,
        seatsAvailable: 100
      });

    eventId = response.body.event.id;
  });

  it('should reject deletion without authentication', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`);

    expect(response.statusCode).toBe(401);
  });

  it('should reject deletion by regular users', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${createToken('USER')}`);

    expect(response.statusCode).toBe(403);
  });

  it('should allow admins to delete events', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.message).toBe('Event deleted successfully');
  });

  it('should return 404 when the event does not exist', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.statusCode).toBe(404);
  });
});

describe('Add seats to event', () => {
  const prisma = require('../src/config/prisma');

  let eventId;
  let initialSeats;

  const adminToken = createToken('ADMIN');
  const userToken = createToken('USER');

  beforeAll(async () => {
    const event = await prisma.event.create({
      data: {
        eventCode: `ADD-SEATS-${Date.now()}`,
        name: 'Add Seats Test Event',
        venue: 'Test Venue',
        category: 'Music',
        dateTime: new Date(Date.now() + 86400000),
        ticketPrice: 500,
        seatsAvailable: 100,
      },
    });

    eventId = event.id;
    initialSeats = event.seatsAvailable;
  });

  test('should return 401 when no token is provided', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(401);
  });

  test('should return 403 for a USER', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(403);
  });

  test('should allow ADMIN to add seats', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(initialSeats + 50);
  });

  test.each([
    [{ seats: 0 }],
    [{ seats: -5 }],
    [{ seats: 1.5 }],
    [{}],
  ])('should reject invalid seat counts: %o', async (body) => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send(body);

    expect(response.statusCode).toBe(400);
  });

  test('should return 404 when event does not exist', async () => {
    const response = await request(app)
      .post('/api/events/non-existing-id/add-seats')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 50 });

    expect(response.statusCode).toBe(404);
  });
  afterAll(async () => {
  if (eventId) {
    await prisma.event.deleteMany({
      where: { id: eventId },
    });
  }
});
});

