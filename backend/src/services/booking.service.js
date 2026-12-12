
const bookingRepository = require('../repositories/booking.repository');

const createBooking = async (userId, eventId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw Object.assign(new Error('Tickets must be a positive integer'), {
      statusCode: 400,
    });
  }

  return bookingRepository.createBooking(userId, eventId, tickets);
};

module.exports = { createBooking };
