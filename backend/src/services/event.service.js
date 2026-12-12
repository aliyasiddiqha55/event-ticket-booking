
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
module.exports = { createEvent, getUpcomingEvents };
