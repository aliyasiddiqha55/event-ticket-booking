
const eventService = require('../services/event.service');

const createEvent = async (req, res) => {
  try {
    const event = await eventService.createEvent(req.body);

    return res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Internal server error'
    });
  }
};

module.exports = { createEvent };
