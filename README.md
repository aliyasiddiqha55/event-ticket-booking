# &#x20;

# \# Event Ticket Booking System

# 

# A full-stack event booking application built with React, Node.js, Express, and PostgreSQL. Users can explore events, book tickets, and manage bookings, while admins manage events and seat availability.

# 

# \*\*Tech Stack:\*\* React · Vite · Node.js · Express · PostgreSQL · Prisma · JWT

# 

# \## Preview

# 

# !\[Events Page](screenshots/home.png)

# 

# !\[Admin Dashboard](screenshots/admin-dashboard.png)

# 

# \## Features

# 

# \- User registration and JWT authentication

# \- Role-based access (User and Admin)

# \- Browse, search, and filter events

# \- Book tickets with automatic price calculation

# \- View booking history and cancel bookings

# \- Admin dashboard for event management

# \- Add seats, update events, and delete events

# \- Backend validation for booking and seat availability

# 

# \## Demo Accounts

# 

# | Role | Email | Password |

# |---|---|---|

# | Admin | admin@tixly.com | Tixly@123 |

# | User | user@tixly.com | Tixly@123 |

# 

# \## Getting Started

# 

# \*\*Requirements:\*\* Node.js, npm, PostgreSQL

# 

# Clone the repository:

# 

# ```bash

# git clone https://github.com/aliyasiddiqha55/event-ticket-booking.git

# cd event-ticket-booking

# ```

# 

# \### Backend

# 

# ```bash

# cd backend

# npm install

# ```

# 

# Create `backend/.env`:

# 

# ```env

# DATABASE\_URL="postgresql://YOUR\_USERNAME:YOUR\_PASSWORD@localhost:5432/event\_booking"

# JWT\_SECRET="your\_secret\_key"

# PORT=5000

# ```

# 

# Run migrations and start the server:

# 

# ```bash

# npx prisma migrate dev

# npx prisma generate

# npm run dev

# ```

# 

# \### Frontend

# 

# Open another terminal:

# 

# ```bash

# cd frontend

# npm install

# ```

# 

# Create `frontend/.env`:

# 

# ```env

# VITE\_API\_URL=http://localhost:5000/api

# ```

# 

# Start the application:

# 

# ```bash

# npm run dev

# ```

# 

# Frontend: `http://localhost:5173`

# 

# \## API Endpoints

# 

# | Method | Endpoint | Description |

# |---|---|---|

# | POST | `/api/auth/register` | Register |

# | POST | `/api/auth/login` | Login |

# | GET | `/api/events` | List events |

# | GET | `/api/events/search` | Search events |

# | POST | `/api/events` | Create event |

# | PUT | `/api/events/:id` | Update event |

# | DELETE | `/api/events/:id` | Delete event |

# | POST | `/api/events/:id/book` | Book tickets |

# | GET | `/api/bookings/me` | My bookings |

# | POST | `/api/bookings/:id/cancel` | Cancel booking |

# 

# \## Testing

# 

# Developed using the Red-Green-Refactor TDD approach.

# 

# | Area | Framework |

# |---|---|

# | Backend | Jest, Supertest |

# | Frontend | Vitest, React Testing Library |

# 

# ```bash

# \# Backend

# cd backend

# npm test -- --runInBand

# 

# \# Frontend

# cd frontend

# npm test

# 

# \# Production build

# npm run build

# ```

# 

# \## AI Assistance

# 

# ChatGPT was used for understanding requirements, debugging, writing tests, and reviewing implementation. Suggestions were evaluated and tested during development.

# 

# \## Author

# 

# \*\*Aliya Siddiqha\*\*

# 

# \[GitHub](https://github.com/aliyasiddiqha55)

# 

