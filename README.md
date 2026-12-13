
# Event Ticket Booking System

A full-stack event booking application built with React, Node.js, Express, and PostgreSQL. Users can explore events, book tickets, and manage bookings, while admins manage events and seat availability.

**Tech Stack:** React · Vite · Node.js · Express · PostgreSQL · Prisma · JWT


## Preview

### Events Page
![Events Page](screenshots/home.png)

### Login Page
![Login Page](screenshots/login.png)

### User Dashboard
![User Dashboard](screenshots/user-dashboard.png)

### Admin Dashboard
![Admin Dashboard](screenshots/admin-dashboard.png)

### My Bookings
![My Bookings](screenshots/my-bookings.png)


## Features

- User registration and JWT authentication
- Role-based access (User and Admin)
- Browse, search, and filter events
- Book tickets with automatic price calculation
- View booking history and cancel bookings
- Admin dashboard for event management
- Add seats, update events, and delete events
- Backend validation for bookings and seat availability

## Demo Accounts

| Role | Email | Password |
|---|---|---|
| User| aliyas@gmail.com | aliya6 |

## Getting Started

**Requirements:** Node.js, npm, PostgreSQL

Clone the repository:

```bash
git clone https://github.com/aliyasiddiqha55/event-ticket-booking.git
cd event-ticket-booking
```

### Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/event_booking"
JWT_SECRET="your_secret_key"
PORT=5000
```

Run migrations and start the server:

```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

### Frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the application:

```bash
npm run dev
```

Frontend: `[http://localhost:5173](https://event-ticket-booking-pi-jade.vercel.app/)`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| GET | `/api/events` | List events |
| GET | `/api/events/search` | Search events |
| POST | `/api/events` | Create event |
| PUT | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| POST | `/api/events/:id/book` | Book tickets |
| GET | `/api/bookings/me` | My bookings |
| POST | `/api/bookings/:id/cancel` | Cancel booking |

## Testing

Developed using the Red-Green-Refactor TDD approach.

| Area | Framework |
|---|---|
| Backend | Jest, Supertest |
| Frontend | Vitest, React Testing Library |

```bash
# Backend tests
cd backend
npm test -- --runInBand

# Frontend tests
cd frontend
npm test

# Production build
npm run build
```


## My AI Usage

### Tools Used

ChatGPT.

### How I Used AI

ChatGPT was used as a development assistant throughout the implementation of this project.

It helped with:

- Breaking down assignment requirements into manageable development tasks.
- Understanding and structuring the frontend and backend architecture.
- Implementing and reviewing routes, controllers, services, and repositories.
- Understanding JWT authentication and role-based access control.
- Writing and improving unit and integration tests.
- Debugging errors encountered during development.
- Following the Test-Driven Development workflow.
- Reviewing validation rules and booking-related business logic.
- Improving frontend functionality and user interface implementation.

### Reflection

AI helped me work more efficiently, understand unfamiliar concepts, and resolve implementation and testing issues.

It was particularly useful for debugging errors, designing test cases, and understanding how different application layers interact.

However, I did not treat AI-generated suggestions as final solutions. I reviewed and adapted the suggestions, ran the application, investigated failing tests, and verified the functionality myself.

AI served as a development assistant, while the implementation decisions, validation, and final verification remained my responsibility.


## Author

**Aliya Siddiqha**

[GitHub](https://github.com/aliyasiddiqha55)


