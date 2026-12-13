
require('dotenv').config();

const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

const categories = {
  Technology: [
    ['India AI Summit 2027', 'Bangalore International Exhibition Centre, Bengaluru', '2027-01-15', 1200],
    ['Future of Cloud Conference', 'HITEX Exhibition Centre, Hyderabad', '2027-02-10', 900],
    ['CyberSecure India', 'Jio World Convention Centre, Mumbai', '2027-03-12', 1500],
    ['Developer Connect', 'Pragati Maidan, New Delhi', '2027-04-18', 700],
    ['Startup Tech Expo', 'Chennai Trade Centre, Chennai', '2027-05-20', 1000],
    ['Data Science India', 'Biswa Bangla Convention Centre, Kolkata', '2027-06-14', 850],
    ['Future of Robotics', 'KTPO Convention Centre, Bengaluru', '2027-07-22', 1100],
    ['Web Innovation Summit', 'CIDCO Exhibition Centre, Navi Mumbai', '2027-08-16', 950],
    ['Digital India Conference', 'India Expo Centre, Greater Noida', '2027-09-11', 800],
    ['NextGen Tech Festival', 'Ramoji Film City, Hyderabad', '2027-10-25', 1300],
  ],

  Business: [
    ['India Business Leaders Forum', 'Taj Palace, New Delhi', '2027-01-20', 2500],
    ['Entrepreneurship Summit', 'The Leela, Bengaluru', '2027-02-15', 1800],
    ['Women in Business Expo', 'Jio World Convention Centre, Mumbai', '2027-03-18', 1200],
    ['Global Trade Conference', 'HITEX, Hyderabad', '2027-04-12', 2000],
    ['Marketing Leaders Meet', 'ITC Grand Chola, Chennai', '2027-05-16', 1500],
    ['Finance and Investment Forum', 'The Lalit, Mumbai', '2027-06-19', 2200],
    ['Retail Business Expo', 'Biswa Bangla Convention Centre, Kolkata', '2027-07-14', 1000],
    ['Startup Founders Meetup', 'Taj Yeshwantpur, Bengaluru', '2027-08-21', 900],
    ['Future of Work Summit', 'Novotel HICC, Hyderabad', '2027-09-17', 1700],
    ['India Global Business Expo', 'India Expo Centre, Greater Noida', '2027-10-28', 2000],
  ],

  Education: [
    ['National Education Summit', 'India Habitat Centre, New Delhi', '2027-01-12', 500],
    ['Study Abroad Fair', 'Chennai Trade Centre, Chennai', '2027-02-18', 300],
    ['EdTech Innovation Expo', 'HITEX, Hyderabad', '2027-03-15', 650],
    ['Career Guidance Conference', 'Bangalore Palace, Bengaluru', '2027-04-20', 400],
    ['Science and Research Festival', 'IISc Convention Centre, Bengaluru', '2027-05-14', 550],
    ['Young Innovators Meet', 'IIT Bombay, Mumbai', '2027-06-17', 350],
    ['Teachers Excellence Forum', 'Ravindra Bharathi, Hyderabad', '2027-07-19', 450],
    ['Higher Education Expo', 'Biswa Bangla Convention Centre, Kolkata', '2027-08-13', 400],
    ['National Coding Olympiad', 'Pragati Maidan, New Delhi', '2027-09-22', 600],
    ['Future Skills Conference', 'Chennai Trade Centre, Chennai', '2027-10-16', 500],
  ],

  'Music & Entertainment': [
    ['Sunburn Music Festival', 'Vagator Beach, Goa', '2027-01-25', 2500],
    ['Bollywood Night Live', 'NSCI Dome, Mumbai', '2027-02-20', 1800],
    ['Indie Music Carnival', 'Palace Grounds, Bengaluru', '2027-03-22', 1200],
    ['Classical Music Evening', 'Shilpakala Vedika, Hyderabad', '2027-04-16', 800],
    ['Comedy Stars Live', 'NCPA, Mumbai', '2027-05-19', 900],
    ['Rock the City', 'Phoenix Marketcity, Chennai', '2027-06-21', 1500],
    ['Indian Idol Live Tour', 'Netaji Indoor Stadium, Kolkata', '2027-07-17', 2000],
    ['Bollywood Dance Festival', 'Indira Gandhi Arena, New Delhi', '2027-08-24', 1100],
    ['Sufi Music Nights', 'Jayamahal Palace, Bengaluru', '2027-09-19', 1000],
    ['Grand Entertainment Carnival', 'Ramoji Film City, Hyderabad', '2027-10-30', 2200],
  ],

  Sports: [
    ['Hyderabad Marathon', 'Gachibowli Stadium, Hyderabad', '2027-01-17', 500],
    ['National Badminton Championship', 'Kanteerava Indoor Stadium, Bengaluru', '2027-02-12', 700],
    ['Mumbai Football Cup', 'Cooperage Football Ground, Mumbai', '2027-03-20', 600],
    ['Cricket Champions League', 'Eden Gardens, Kolkata', '2027-04-24', 1200],
    ['National Swimming Meet', 'Aquatic Complex, New Delhi', '2027-05-18', 450],
    ['Tennis Open India', 'DLTA Complex, New Delhi', '2027-06-15', 900],
    ['Pro Kabaddi Championship', 'Gachibowli Indoor Stadium, Hyderabad', '2027-07-23', 800],
    ['Cycling India Challenge', 'Marine Drive, Mumbai', '2027-08-18', 550],
    ['National Basketball League', 'Sree Kanteerava Stadium, Bengaluru', '2027-09-20', 750],
    ['India Sports Festival', 'Jawaharlal Nehru Stadium, Chennai', '2027-10-26', 1000],
  ],

  Culture: [
    ['Jaipur Literature Festival', 'Diggi Palace, Jaipur', '2027-01-28', 600],
    ['Kochi Art and Culture Fest', 'Durbar Hall, Kochi', '2027-02-22', 450],
    ['Holi Cultural Carnival', 'Central Park, Jaipur', '2027-03-10', 500],
    ['Indian Heritage Festival', 'Purana Qila, New Delhi', '2027-04-14', 400],
    ['Bengal Folk Arts Festival', 'Rabindra Sadan, Kolkata', '2027-05-22', 350],
    ['South India Cultural Expo', 'Shilparamam, Hyderabad', '2027-06-20', 450],
    ['Traditional Dance Festival', 'Kalakshetra, Chennai', '2027-07-16', 500],
    ['Monsoon Art Exhibition', 'Jehangir Art Gallery, Mumbai', '2027-08-20', 300],
    ['Onam Cultural Celebration', 'Durbar Hall Ground, Kochi', '2027-09-15', 400],
    ['Diwali Cultural Festival', 'Palace Grounds, Bengaluru', '2027-10-29', 650],
  ],
};

async function main() {
  const events = Object.entries(categories).flatMap(
    ([category, records]) =>
      records.map(([name, venue, date, ticketPrice], index) => ({
        eventCode: `${category.slice(0, 3).toUpperCase()}-${String(index + 1).padStart(3, '0')}`,
        name,
        venue,
        category,
        dateTime: new Date(`${date}T10:00:00+05:30`),
        ticketPrice,
        seatsAvailable: 100,
      }))
  );

  // Existing database has no bookings, so replacing these events is safe.
  await prisma.event.deleteMany();

  await prisma.event.createMany({
    data: events,
  });

  console.log(`Successfully added ${events.length} events.`);

  for (const [category, records] of Object.entries(categories)) {
    console.log(`${category}: ${records.length} events`);
  }
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });
