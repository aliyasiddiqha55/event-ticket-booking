# &#x20;# Event Ticket Booking System

# 

# \## About the Project

# 

# This is a full-stack web application built as a Test-Driven Development (TDD) kata.

# 

# Users can browse upcoming events, search and filter events, book tickets, and cancel bookings before an event starts. Administrators can create, update, and delete events and add more seats.

# 

# The backend handles the important business rules, including seat limits, preventing bookings for past events, and safe cancellations. These rules are covered by automated tests written before implementation.

# 

# \## Features

# 

# \### For Users

# 

# \- Register and log in securely using JWT authentication.

# \- Browse all upcoming events.

# \- Search and filter events by name, venue, category, date range, and price range.

# \- Book one or more tickets and view the total price.

# \- View booking history with booking status (confirmed or cancelled).

# \- Cancel a booking before the event starts.

# 

# \### For Administrators

# 

# \- Role-based access to protected operations.

# \- Create, update, and delete events.

# \- Add seats to existing events.

# \- Perform all regular user operations, including booking tickets.

# 

# \### Booking Rules Enforced by the Backend

# 

# | Rule | Behaviour |

# |---|---|

# | Unique event code | Two events cannot share the same event code, regardless of letter case. |

# | Ticket count | Must be a whole number, at least 1, and no more than the available seats. |

# | Seat availability | A rejected booking request never changes the available seat count. |

# | No past events | Events that have already started cannot be booked. |

# | Price snapshot | The booking stores the ticket price at booking time multiplied by the number of tickets. |

# | Cancellation | Only the booking owner can cancel, only before the event starts, and a booking cannot be cancelled twice. |

# | Seats restored | Cancelling a booking returns the tickets to the available seat count. |

# 

# \## Technology Stack

# 

# | Layer | Technologies |

# |---|---|

# | Frontend | React, Vite, React Router, Axios, Tailwind CSS, Lucide React |

# | Backend | Node.js, Express.js, Prisma ORM, PostgreSQL, JWT, bcryptjs |

# | Backend Testing | Jest, Supertest |

# | Frontend Testing | Vitest, React Testing Library |

# 

# \## Project Structure

# 

# ```text

# event-ticket-booking/

# ├── backend/

# │   ├── prisma/             # Database schema and migrations

# │   ├── src/

# │   │   ├── config/         # Database and application configuration

# │   │   ├── controllers/    # Handle HTTP requests and responses

# │   │   ├── middleware/     # Authentication and role checks

# │   │   ├── repositories/   # Database operations

# │   │   ├── routes/         # API route definitions

# │   │   ├── services/       # Business logic and validation

# │   │   ├── app.js          # Express application

# │   │   └── server.js       # Starts the server

# │   ├── tests/

# │   └── package.json

# │

# ├── frontend/

# │   ├── public/

# │   ├── src/

# │   │   ├── components/     # Reusable UI components

# │   │   ├── context/        # Authentication state

# │   │   ├── pages/          # Application pages

# │   │   ├── services/       # API calls

# │   │   └── test/           # Frontend test setup

# │   ├── package.json

# │   └── vite.config.js

# │

# ├── prompts/                # AI conversation history, if included

# ├── screenshots/            # Application screenshots

# └── README.md

# ```

# 

# The backend follows a layered architecture:

# 

# \*\*Routes → Controllers → Services → Repositories\*\*

# 

# Each layer has a separate responsibility, making the application easier to maintain and test.

# 

# \## Getting Started

# 

# \### Prerequisites

# 

# \- Node.js 18 or newer

# \- npm

# \- PostgreSQL

# 

# \### 1. Clone the Repository

# 

# ```bash

# git clone https://github.com/aliyasiddiqha55/event-ticket-booking.git

# cd event-ticket-booking

# ```

# 

# \### 2. Backend Setup

# 

# Navigate to the backend directory:

# 

# ```bash

# cd backend

# npm install

# ```

# 

# Create a `.env` file inside the `backend` directory:

# 

# ```env

# DATABASE\_URL="postgresql://YOUR\_POSTGRES\_USERNAME:YOUR\_POSTGRES\_PASSWORD@localhost:5432/event\_booking"

# JWT\_SECRET="your\_secret\_key"

# PORT=5000

# ```

# 

# Replace the PostgreSQL username and password with your own database credentials.

# 

# For a typical local PostgreSQL installation, the username may be `postgres`.

# 

# Run the Prisma migrations and generate the Prisma Client:

# 

# ```bash

# npx prisma migrate dev

# npx prisma generate

# ```

# 

# Start the backend server:

# 

# ```bash

# npm run dev

# ```

# 

# The backend API runs at:

# 

# `http://localhost:5000`

# 

# \### 3. Frontend Setup

# 

# Open a second terminal and navigate to the frontend directory:

# 

# ```bash

# cd frontend

# npm install

# ```

# 

# Create a `.env` file inside the `frontend` directory:

# 

# ```env

# VITE\_API\_URL=http://localhost:5000/api

# ```

# 

# Start the frontend development server:

# 

# ```bash

# npm run dev

# ```

# 

# The frontend application runs at:

# 

# `http://localhost:5173`

# 

# \## Authentication and Roles

# 

# The application supports two roles:

# 

# | Role | Permissions |

# |---|---|

# | USER | Browse events, book tickets, view personal bookings, and cancel eligible bookings. |

# | ADMIN | Perform all user operations, manage events, and add available seats. |

# 

# Public registration always creates a USER account. Admin access is assigned separately and cannot be obtained through public registration.

# 

# \### Demo Accounts

# 

# The following accounts will be provided for reviewing the application.

# 

# | Role | Email | Password |

# |---|---|---|

# | USER | To be added | To be added |

# | ADMIN | To be added | To be added |

# 

# Demo credentials will be added after creating dedicated reviewer accounts.

# 

# \## API Overview

# 

# All protected routes require a JWT in the Authorization header:

# 

# `Authorization: Bearer <token>`

# 

# | Method | Endpoint | Description | Access |

# |---|---|---|---|

# | POST | `/api/auth/register` | Register a new user | Public |

# | POST | `/api/auth/login` | Log in and receive a token | Public |

# | GET | `/api/events` | List upcoming events | Authenticated |

# | GET | `/api/events/search` | Search and filter events | Authenticated |

# | POST | `/api/events` | Create an event | Admin |

# | PUT | `/api/events/:id` | Update an event | Admin |

# | DELETE | `/api/events/:id` | Delete an event | Admin |

# | POST | `/api/events/:id/add-seats` | Add seats to an event | Admin |

# | POST | `/api/events/:id/book` | Book tickets | Authenticated |

# | GET | `/api/bookings/me` | View personal bookings | Authenticated |

# | POST | `/api/bookings/:id/cancel` | Cancel a booking | Authenticated |

# 

# \## Testing

# 

# This project follows Test-Driven Development (TDD):

# 

# 1\. \*\*Red:\*\* Write a failing test for the expected behaviour.

# 2\. \*\*Green:\*\* Implement the minimum code required to pass the test.

# 3\. \*\*Refactor:\*\* Improve the implementation while keeping all tests passing.

# 

# \### Backend Tests

# 

# From the backend directory:

# 

# ```bash

# npm test -- --runInBand

# ```

# 

# The tests run sequentially because they share a test database.

# 

# \### Frontend Tests

# 

# From the frontend directory:

# 

# ```bash

# npm test

# ```

# 

# \### Production Build

# 

# From the frontend directory:

# 

# ```bash

# npm run build

# ```

# 

# \## Test Report

# 

# The backend and frontend test suites were executed during development.

# 

# The final test results will be updated after the last verification run.

# 

# \## Screenshots

# 

# Click the links below to view the application screenshots.

# 

# \- \[Home / Events Page](screenshots/home.png)

# \- \[Login Page](screenshots/login.png)

# \- \[User Dashboard](screenshots/user-dashboard.png)

# \- \[My Bookings](screenshots/my-bookings.png)

# \- \[Admin Dashboard](screenshots/admin-dashboard.png)

# \- \[Admin Event Management](screenshots/admin-events.png)

# 

# \## Live Demo

# 

# Deployment link: To be added after deployment.

# 

# \## My AI Usage

# 

# \### Tools Used

# 

# ChatGPT.

# 

# \### How I Used AI

# 

# ChatGPT was used as a development assistant throughout the implementation of this project.

# 

# It helped with:

# 

# \- Breaking down assignment requirements into manageable development tasks.

# \- Understanding and structuring the frontend and backend architecture.

# \- Implementing and reviewing routes, controllers, services, and repositories.

# \- Understanding JWT authentication and role-based access control.

# \- Writing and improving unit and integration tests.

# \- Debugging errors encountered during development.

# \- Following the Test-Driven Development workflow.

# \- Reviewing validation rules and booking-related business logic.

# \- Improving frontend functionality and user interface implementation.

# 

# \### Reflection

# 

# AI helped me work more efficiently, understand unfamiliar concepts, and resolve implementation and testing issues.

# 

# It was particularly useful for debugging errors, designing test cases, and understanding how different application layers interact.

# 

# However, I did not treat AI-generated suggestions as final solutions. I reviewed and adapted the suggestions, ran the application, investigated failing tests, and verified the functionality myself.

# 

# AI served as a development assistant, while the implementation decisions, validation, and final verification remained my responsibility.

# 

# \## Author

# 

# Aliya Siddiqha

