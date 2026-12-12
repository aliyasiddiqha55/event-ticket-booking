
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
//events
const getUpcomingEvents = async (req, res) => {
  try {
    const events = await eventService.getUpcomingEvents();

    return res.status(200).json({ events });
  } catch (error) {
    return res.status(500).json({
      message: 'Failed to fetch events'
    });
  }
};

//event pricing and all

const searchEvents = async (req, res) => {
  try {
    const events = await eventService.searchEvents(req.query);

    return res.status(200).json({ events });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to search events'
    });
  }
};
const updateEvent = async (req, res) => {
  try {
    const event = await eventService.updateEvent(
      req.params.id,
      req.body
    );

    return res.status(200).json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to update event'
    });
  }
};
const deleteEvent = async (req, res) => {
  try {
    await eventService.deleteEvent(req.params.id);

    return res.status(200).json({
      message: 'Event deleted successfully'
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Failed to delete event'
    });
  }
};

const addSeats = async (req, res) => {
  try {
    const event = await eventService.addSeats(
      req.params.id,
      req.body.seats
    );

    return res.status(200).json({
      message: 'Seats added successfully',
      event,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || 'Internal server error',
    });
  }
};


module.exports = {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
};
