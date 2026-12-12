
const express = require('express');
const router = express.Router();

const authMiddleware = require('../middleware/auth.middleware');
const adminMiddleware = require('../middleware/admin.middleware');
const eventController = require('../controllers/event.controller');

router.post(
  '/',
  authMiddleware,
  adminMiddleware,
  eventController.createEvent
);

module.exports = router;
