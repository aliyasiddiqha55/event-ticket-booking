
const bookingRepository = require('../repositories/booking.repository');

const createBooking = async (userId, eventId, tickets) => {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw Object.assign(new Error('Tickets must be a positive integer'), {
      statusCode: 400,
    });
  }

  return bookingRepository.createBooking(userId, eventId, tickets);
};
const getMyBookings = async (userId) => {
  return bookingRepository.findUserBookings(userId);
};

const cancelBooking = async (userId, bookingId) => {
  return bookingRepository.cancelBooking(userId, bookingId);
};

module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
