const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const bookingController = require('../controllers/booking.controller');

router.post(
  '/:id/book',
  authMiddleware,
  bookingController.createBooking
);

module.exports = router;