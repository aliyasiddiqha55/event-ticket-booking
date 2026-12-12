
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

module.exports = { createBooking };
