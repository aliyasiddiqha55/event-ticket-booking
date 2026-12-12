
const prisma = require('../config/prisma');

const createEvent = async (eventData) => {
  return prisma.event.create({
    data: eventData
  });
};
//events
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

module.exports = { createEvent , findUpcomingEvents };
