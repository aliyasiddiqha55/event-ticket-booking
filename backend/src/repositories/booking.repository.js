
const prisma = require('../config/prisma');

const createBooking = async (userId, eventId, tickets) => {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({
      where: { id: eventId },
    });

    if (!event) {
      throw Object.assign(new Error('Event not found'), {
        statusCode: 404,
      });
    }

    if (event.dateTime <= new Date()) {
      throw Object.assign(new Error('Past events cannot be booked'), {
        statusCode: 400,
      });
    }
    const findUserBookings = async (userId) => {
  return prisma.booking.findMany({
    where: {
      userId,
    },
    include: {
      event: {
        select: {
          name: true,
          venue: true,
          category: true,
          dateTime: true,
          ticketPrice: true,
        },
      },
    },
    orderBy: {
      bookedAt: 'desc',
    },
  });
};

    const updated = await tx.event.updateMany({
      where: {
        id: eventId,
        seatsAvailable: { gte: tickets },
        dateTime: { gt: new Date() },
      },
      data: {
        seatsAvailable: { decrement: tickets },
      },
    });

    if (updated.count === 0) {
      throw Object.assign(new Error('Not enough seats available'), {
        statusCode: 409,
      });
    }

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice: event.ticketPrice * tickets,
      },
    });
  });
};
const findUserBookings = async (userId) => {
  return prisma.booking.findMany({
    where: {
      userId,
    },
    include: {
      event: {
        select: {
          name: true,
          venue: true,
          category: true,
          dateTime: true,
          ticketPrice: true,
        },
      },
    },
    orderBy: {
      bookedAt: 'desc',
    },
  });
};

module.exports = {
  createBooking,
  findUserBookings,
};
