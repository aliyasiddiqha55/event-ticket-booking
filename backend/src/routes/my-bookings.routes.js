const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const bookingController = require('../controllers/booking.controller');

router.get(
  '/me',
  authMiddleware,
  bookingController.getMyBookings
);

router.post(
  '/:id/cancel',
  authMiddleware,
  bookingController.cancelBooking
);


module.exports = router;