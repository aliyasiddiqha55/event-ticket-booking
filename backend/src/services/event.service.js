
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

  try {
    return await eventRepository.createEvent({
      eventCode,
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

//pricing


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

module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents
};
