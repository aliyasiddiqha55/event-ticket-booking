# &#x20;# Event Ticket Booking System

# 

# A full-stack event ticket booking application built using React, Node.js, Express, and PostgreSQL. Users can explore events, book tickets, and manage their bookings, while administrators can manage events and available seats.

# 

# \## Live Demo

# 

# \- \*\*Application:\*\* To be added

# \- \*\*GitHub:\*\* https://github.com/aliyasiddiqha55/event-ticket-booking

# 

# \### Demo Accounts

# 

# | Role | Email | Password |

# |---|---|---|

# | Admin | admin@tixly.com | Tixly@123 |

# | User | user@tixly.com | Tixly@123 |

# 

# \### Screenshots

# 

# \*\*Events Page\*\*

# 

# !\[Events Page](screenshots/home.png)

# 

# \*\*Login Page\*\*

# 

# !\[Login Page](screenshots/login.png)

# 

# \*\*Admin Dashboard\*\*

# 

# !\[Admin Dashboard](screenshots/admin-dashboard.png)

# 

# \## Features

# 

# \- Secure registration and login using JWT authentication.

# \- Separate USER and ADMIN roles.

# \- Browse, search, and filter upcoming events.

# \- Book multiple tickets with automatic price calculation.

# \- View personal booking history.

# \- Cancel bookings before an event starts.

# \- Admin dashboard for creating, updating, and deleting events.

# \- Add seats to existing events.

# \- Backend validation for ticket availability, booking limits, and cancellations.

# 

# \## Technology Stack

# 

# | Layer | Technologies |

# |---|---|

# | Frontend | React, Vite, React Router, Axios, Tailwind CSS, Lucide React |

# | Backend | Node.js, Express.js |

# | Database | PostgreSQL |

# | ORM | Prisma |

# | Authentication | JWT, bcryptjs |

# | Testing | Jest, Supertest, Vitest, React Testing Library |

# | Version Control | Git, GitHub |

# 

# \## System Architecture

# 

# The application follows a layered backend architecture.

# 

# ```mermaid

# flowchart TD

# &#x20;   A\[React Frontend] --> B\[Express REST API]

# &#x20;   B --> C\[Authentication Middleware]

# &#x20;   C --> D\[Controllers]

# &#x20;   D --> E\[Services]

# &#x20;   E --> F\[Repositories]

# &#x20;   F --> G\[(PostgreSQL Database)]

# ```

# 

# The frontend communicates with the backend through REST APIs. The backend handles authentication, validation, and booking logic before interacting with PostgreSQL through Prisma.

# 

# \## Installation and Setup

# 

# \*\*Prerequisites:\*\* Node.js, npm, and PostgreSQL.

# 

# \### 1. Clone the repository

# 

# ```bash

# git clone https://github.com/aliyasiddiqha55/event-ticket-booking.git

# cd event-ticket-booking

# ```

# 

# \### 2. Backend setup

# 

# ```bash

# cd backend

# npm install

# ```

# 

# Create a `.env` file inside the backend directory:

# 

# ```env

# DATABASE\_URL="postgresql://YOUR\_USERNAME:YOUR\_PASSWORD@localhost:5432/event\_booking"

# JWT\_SECRET="your\_secret\_key"

# PORT=5000

# ```

# 

# Replace the database username and password with your local PostgreSQL credentials.

# 

# Run database migrations and generate Prisma Client:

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

# The backend runs at `http://localhost:5000`.

# 

# \### 3. Frontend setup

# 

# Open another terminal:

# 

# ```bash

# cd frontend

# npm install

# ```

# 

# Create a `.env` file inside the frontend directory:

# 

# ```env

# VITE\_API\_URL=http://localhost:5000/api

# ```

# 

# Start the frontend:

# 

# ```bash

# npm run dev

# ```

# 

# Open `http://localhost:5173` in your browser.

# 

# \## API Overview

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | POST | `/api/auth/register` | Register a user |

# | POST | `/api/auth/login` | User login |

# | GET | `/api/events` | Get upcoming events |

# | GET | `/api/events/search` | Search and filter events |

# | POST | `/api/events` | Create an event |

# | PUT | `/api/events/:id` | Update an event |

# | DELETE | `/api/events/:id` | Delete an event |

# | POST | `/api/events/:id/add-seats` | Add seats to an event |

# | POST | `/api/events/:id/book` | Book tickets |

# | GET | `/api/bookings/me` | View personal bookings |

# | POST | `/api/bookings/:id/cancel` | Cancel a booking |

# 

# Protected endpoints require JWT authentication. Event management operations are restricted to administrators.

# 

# \## Testing

# 

# The project follows Test-Driven Development (TDD), using the Red-Green-Refactor approach.

# 

# \- \*\*Backend:\*\* Jest and Supertest

# \- \*\*Frontend:\*\* Vitest and React Testing Library

# 

# Run backend tests:

# 

# ```bash

# cd backend

# npm test -- --runInBand

# ```

# 

# Run frontend tests:

# 

# ```bash

# cd frontend

# npm test

# ```

# 

# Create a production build:

# 

# ```bash

# cd frontend

# npm run build

# ```

# 

# \## AI Usage

# 

# ChatGPT was used as a development assistant for understanding requirements, planning the application structure, debugging, writing tests, and reviewing implementation logic.

# 

# AI suggestions were reviewed and tested during development. The application was run and its functionality was verified through automated tests.

# 

# \## Author

# 

# \*\*Aliya Siddiqha\*\*

