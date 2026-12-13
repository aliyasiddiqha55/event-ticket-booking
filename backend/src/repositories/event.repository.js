
const prisma = require('../config/prisma');

const createEvent = async (eventData) => {
  return prisma.event.create({
    data: eventData
  });
};

// Find event code without considering uppercase/lowercase
const findEventByCodeInsensitive = async (eventCode, excludeId = null) => {
  return prisma.event.findFirst({
    where: {
      eventCode: {
        equals: eventCode,
        mode: 'insensitive'
      },
      ...(excludeId ? { id: { not: excludeId } } : {})
    }
  });
};

// Events
const findUpcomingEvents = async () => {
  return prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date()
      }
    },
    orderBy: {
      dateTime: 'asc'
    }
  });
};

const searchEvents = async (filters) => {
  const where = {};

  if (filters.name) {
    where.name = {
      contains: filters.name,
      mode: 'insensitive'
    };
  }

  if (filters.venue) {
    where.venue = {
      contains: filters.venue,
      mode: 'insensitive'
    };
  }

  if (filters.category) {
    where.category = {
      contains: filters.category,
      mode: 'insensitive'
    };
  }

  if (filters.dateFrom || filters.dateTo) {
    where.dateTime = {};

    if (filters.dateFrom) {
      where.dateTime.gte = new Date(filters.dateFrom);
    }

    if (filters.dateTo) {
      where.dateTime.lte = new Date(filters.dateTo);
    }
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    where.ticketPrice = {};

    if (filters.minPrice !== undefined) {
      where.ticketPrice.gte = filters.minPrice;
    }

    if (filters.maxPrice !== undefined) {
      where.ticketPrice.lte = filters.maxPrice;
    }
  }

  return prisma.event.findMany({
    where,
    orderBy: {
      dateTime: 'asc'
    }
  });
};

const updateEvent = async (id, eventData) => {
  return prisma.event.update({
    where: { id },
    data: eventData
  });
};

// Delete event
const deleteEvent = async (id) => {
  return prisma.event.delete({
    where: { id }
  });
};

const addSeats = async (id, seats) => {
  return prisma.event.update({
    where: { id },
    data: {
      seatsAvailable: {
        increment: seats
      }
    }
  });
};

module.exports = {
  createEvent,
  findEventByCodeInsensitive,
  findUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats
};
