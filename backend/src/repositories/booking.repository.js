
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
//     const findUserBookings = async (userId) => {
//   return prisma.booking.findMany({
//     where: {
//       userId,
//     },
//     include: {
//       event: {
//         select: {
//           name: true,
//           venue: true,
//           category: true,
//           dateTime: true,
//           ticketPrice: true,
//         },
//       },
//     },
//     orderBy: {
//       bookedAt: 'desc',
//     },
//   });
// };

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

const cancelBooking = async (userId, bookingId) => {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw Object.assign(new Error('Booking not found'), {
        statusCode: 404,
      });
    }

    if (booking.userId !== userId) {
      throw Object.assign(new Error('You cannot cancel this booking'), {
        statusCode: 403,
      });
    }

    if (booking.status === 'CANCELLED') {
      throw Object.assign(new Error('Booking already cancelled'), {
        statusCode: 409,
      });
    }

    if (booking.event.dateTime <= new Date()) {
      throw Object.assign(new Error('Event has already started'), {
        statusCode: 400,
      });
    }

    // Update only if the booking is still confirmed.
    // This prevents two simultaneous cancellation requests
    // from restoring the same seats twice.
    const result = await tx.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: 'CONFIRMED',
      },
      data: {
        status: 'CANCELLED',
      },
    });

    if (result.count === 0) {
      throw Object.assign(new Error('Booking already cancelled'), {
        statusCode: 409,
      });
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: {
        seatsAvailable: {
          increment: booking.tickets,
        },
      },
    });

    return tx.booking.findUnique({
      where: { id: bookingId },
    });
  });
};


module.exports = {
  createBooking,
  findUserBookings,
  cancelBooking,
};
