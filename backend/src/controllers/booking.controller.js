
const bookingService = require('../services/booking.service');

const createBooking = async (req, res) => {
  try {
    const booking = await bookingService.createBooking(
      req.user.userId,
      req.params.id,
      req.body.tickets
    );

    return res.status(201).json({
      message: 'Tickets booked successfully',
      booking,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};
const getMyBookings = async (req, res) => {
  try {
    const bookings = await bookingService.getMyBookings(
      req.user.userId
    );

    return res.status(200).json({ bookings });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await bookingService.cancelBooking(
      req.user.userId,
      req.params.id
    );

    return res.status(200).json({
      message: 'Booking cancelled successfully',
      booking,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};


module.exports = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
