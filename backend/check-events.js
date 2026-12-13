require('dotenv').config();

const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function main() {
  const [events, bookings] = await Promise.all([
    prisma.event.findMany({
      select: {
        id: true,
        eventCode: true,
        name: true
      }
    }),
    prisma.booking.findMany({
      select: {
        eventId: true,
        status: true
      }
    })
  ]);

  console.log('Total events:', events.length);
  console.log('Total bookings:', bookings.length);

  const bookingsByEvent = {};

  bookings.forEach(booking => {
    bookingsByEvent[booking.eventId] =
      (bookingsByEvent[booking.eventId] || 0) + 1;
  });

  console.log('Events with bookings:', bookingsByEvent);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
