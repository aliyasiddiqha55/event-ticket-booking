
const eventRepository = require('../repositories/event.repository');

const createEvent = async (eventData) => {
  const {
    eventCode,
    name,
    venue,
    category,
    dateTime,
    ticketPrice,
    seatsAvailable
  } = eventData;

  if (
    !eventCode ||
    !name ||
    !venue ||
    !category ||
    !dateTime ||
    ticketPrice === undefined ||
    seatsAvailable === undefined
  ) {
    const error = new Error('All event fields are required');
    error.statusCode = 400;
    throw error;
  }

  if (typeof eventCode !== 'string' || !eventCode.trim()) {
    const error = new Error('Invalid event code');
    error.statusCode = 400;
    throw error;
  }

  const normalizedEventCode = eventCode.trim();
  const parsedDate = new Date(dateTime);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    typeof ticketPrice !== 'number' ||
    !Number.isFinite(ticketPrice) ||
    ticketPrice < 0 ||
    !Number.isInteger(seatsAvailable) ||
    seatsAvailable < 1
  ) {
    const error = new Error('Invalid event details');
    error.statusCode = 400;
    throw error;
  }

  const existingEvent = await eventRepository.findEventByCodeInsensitive(
    normalizedEventCode
  );

  if (existingEvent) {
    const error = new Error('Event code already exists');
    error.statusCode = 409;
    throw error;
  }

  try {
    return await eventRepository.createEvent({
      eventCode: normalizedEventCode,
      name,
      venue,
      category,
      dateTime: parsedDate,
      ticketPrice,
      seatsAvailable
    });
  } catch (error) {
    if (error.code === 'P2002') {
      const duplicateError = new Error('Event code already exists');
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};

const getUpcomingEvents = async () => {
  return eventRepository.findUpcomingEvents();
};

// Search events
const searchEvents = async (filters) => {
  const { dateFrom, dateTo, minPrice, maxPrice } = filters;

  if (
    (dateFrom && Number.isNaN(Date.parse(dateFrom))) ||
    (dateTo && Number.isNaN(Date.parse(dateTo)))
  ) {
    const error = new Error('Invalid date filter');
    error.statusCode = 400;
    throw error;
  }

  if (
    (minPrice !== undefined &&
      (minPrice === '' || !Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||
    (maxPrice !== undefined &&
      (maxPrice === '' || !Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0))
  ) {
    const error = new Error('Invalid price filter');
    error.statusCode = 400;
    throw error;
  }

  const parsedMin = minPrice !== undefined ? Number(minPrice) : undefined;
  const parsedMax = maxPrice !== undefined ? Number(maxPrice) : undefined;

  if (
    parsedMin !== undefined &&
    parsedMax !== undefined &&
    parsedMin > parsedMax
  ) {
    const error = new Error('Minimum price cannot exceed maximum price');
    error.statusCode = 400;
    throw error;
  }

  if (dateFrom && dateTo && new Date(dateFrom) > new Date(dateTo)) {
    const error = new Error('Start date cannot be after end date');
    error.statusCode = 400;
    throw error;
  }

  return eventRepository.searchEvents({
    ...filters,
    minPrice: parsedMin,
    maxPrice: parsedMax
  });
};

// Update event
const updateEvent = async (id, eventData) => {
  const allowedFields = [
    'eventCode',
    'name',
    'venue',
    'category',
    'dateTime',
    'ticketPrice',
    'seatsAvailable'
  ];

  const data = {};

  for (const field of allowedFields) {
    if (eventData[field] !== undefined) {
      data[field] = eventData[field];
    }
  }

  if (Object.keys(data).length === 0) {
    const error = new Error('At least one valid field is required');
    error.statusCode = 400;
    throw error;
  }

  for (const field of ['eventCode', 'name', 'venue', 'category']) {
    if (
      field in data &&
      (typeof data[field] !== 'string' || !data[field].trim())
    ) {
      const error = new Error(`Invalid ${field}`);
      error.statusCode = 400;
      throw error;
    }
  }

  if ('eventCode' in data) {
    data.eventCode = data.eventCode.trim();

    const existingEvent = await eventRepository.findEventByCodeInsensitive(
      data.eventCode,
      id
    );

    if (existingEvent) {
      const error = new Error('Event code already exists');
      error.statusCode = 409;
      throw error;
    }
  }

  if ('dateTime' in data) {
    const parsedDate = new Date(data.dateTime);

    if (Number.isNaN(parsedDate.getTime())) {
      const error = new Error('Invalid event date');
      error.statusCode = 400;
      throw error;
    }

    data.dateTime = parsedDate;
  }

  if (
    'ticketPrice' in data &&
    (typeof data.ticketPrice !== 'number' ||
      !Number.isFinite(data.ticketPrice) ||
      data.ticketPrice < 0)
  ) {
    const error = new Error('Invalid ticket price');
    error.statusCode = 400;
    throw error;
  }

  if (
    'seatsAvailable' in data &&
    (!Number.isInteger(data.seatsAvailable) ||
      data.seatsAvailable < 0)
  ) {
    const error = new Error('Invalid seats available');
    error.statusCode = 400;
    throw error;
  }

  try {
    return await eventRepository.updateEvent(id, data);
  } catch (error) {
    if (error.code === 'P2002') {
      const duplicateError = new Error('Event code already exists');
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    if (error.code === 'P2025') {
      const notFoundError = new Error('Event not found');
      notFoundError.statusCode = 404;
      throw notFoundError;
    }

    throw error;
  }
};

const deleteEvent = async (id) => {
  try {
    return await eventRepository.deleteEvent(id);
  } catch (error) {
    if (error.code === 'P2025') {
      const notFoundError = new Error('Event not found');
      notFoundError.statusCode = 404;
      throw notFoundError;
    }

    throw error;
  }
};

const addSeats = async (id, seats) => {
  if (!Number.isInteger(seats) || seats < 1) {
    throw Object.assign(new Error('Seats must be a positive integer'), {
      statusCode: 400
    });
  }

  try {
    return await eventRepository.addSeats(id, seats);
  } catch (error) {
    if (error.code === 'P2025') {
      throw Object.assign(new Error('Event not found'), {
        statusCode: 404
      });
    }

    throw error;
  }
};

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
};
