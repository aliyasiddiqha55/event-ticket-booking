
const prisma = require('../config/prisma');

const createEvent = async (eventData) => {
  return prisma.event.create({
    data: eventData
  });
};

module.exports = { createEvent };
