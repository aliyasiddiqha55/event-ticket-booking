
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const adminMiddleware = require('../middleware/admin.middleware');
const eventController = require('../controllers/event.controller');
router.get(
  '/search',
  authMiddleware,
  eventController.searchEvents
);

router.post(
  '/:id/add-seats',
  authMiddleware,
  adminMiddleware,
  eventController.addSeats
);


router.put(
  '/:id',
  authMiddleware,
  adminMiddleware,
  eventController.updateEvent
);
router.delete(
  '/:id',
  authMiddleware,
  adminMiddleware,
  eventController.deleteEvent
);
router.get(
  '/',
  authMiddleware,
  eventController.getUpcomingEvents
);

router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  eventController.createEvent
);

module.exports = router;
