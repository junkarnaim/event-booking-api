# EventAura – Full-Stack Event Booking Platform

EventAura is a full-stack event booking platform that allows users to discover events, create accounts, and book tickets. Organizers can manage their events through a dedicated dashboard.

The project is built with **React, Node.js, Express.js, and MongoDB**. It includes JWT-based authentication, role-based access control, booking management, concurrency-aware seat allocation, and email notifications.

## Features

### User features
- User registration and login.
- JWT-based authentication.
- Browse published upcoming events.
- View event details.
- Book event tickets.
- View personal booking information.
- Responsive interface with dark and light themes.

### Organizer features
- Organizer registration with an invite code.
- Dedicated organizer dashboard.
- Create and manage events.
- Edit event details.
- Delete events when no bookings prevent deletion.
- View event information and booking-related statistics.
- Draft and publish workflow in progress: organizers can use the dashboard controls; final backend verification is pending.

### Backend and security
- RESTful API built with Express.js.
- MongoDB database with Mongoose.
- Password hashing with bcrypt.
- JWT authentication and role-based authorization.
- Request validation with Zod.
- Security headers with Helmet.
- CORS configuration.
- Organizer ownership checks for event management.
- Atomic seat allocation to help prevent overbooking.
- Pagination for event listings.
- Asynchronous email notification queue.
- Email templates using Nodemailer.

## Tech Stack

**Frontend**
- React
- Vite
- React Router
- Tailwind CSS
- Framer Motion
- Axios
- Lucide React

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens
- bcrypt
- Zod
- Nodemailer
- Helmet

**Deployment**
- Backend: Render
- Database: MongoDB Atlas
- Frontend: Vite production build; deployment configuration to be finalized.

## Project Structure

```text
event-booking-api/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── server.js
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm
- MongoDB Atlas account or local MongoDB instance
- Git

### 1. Clone the repository

```bash
git clone https://github.com/junkarnaim/event-booking-api.git
cd event-booking-api
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure the variables required by the backend.

Typical configuration includes:

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Also configure the organizer invite code and SMTP settings if they are required by your backend configuration.

Use the exact variable names expected by the files in `src/config/` and `src/`. Never commit your real `.env` file or credentials.

### 4. Start the backend

```bash
npm run dev
```

The backend should be available at:

```text
http://localhost:5001
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

Configure the frontend API base URL using the environment variable expected by `client/src/services/api.js`.

### 6. Start the frontend

```bash
npm run dev
```

Vite will display the local development URL, normally:

```text
http://localhost:5173
```

### 7. Build the frontend

```bash
npm run build
```

## API Overview

The backend exposes REST API routes under `/api`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check API health |
| POST | `/api/auth/register` | Register a user |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get authenticated user |
| POST | `/api/events` | Create an event (organizer) |
| GET | `/api/events` | Browse published events |
| GET | `/api/events/:id` | Get event details |
| PATCH | `/api/events/:id` | Update an event (organizer) |
| DELETE | `/api/events/:id` | Delete an event (organizer) |

Booking and organizer routes are also available. Refer to the route files in `src/routes/` for the exact paths and request formats.

## Important Implementation Details

### Authentication and authorization

Protected API routes use JWT authentication. Organizer-only actions are guarded by role-based middleware, and event updates are restricted to the event's owning organizer.

### Seat allocation

Booking logic uses database-level atomic updates to reduce the risk of two users booking the same remaining seats concurrently.

### Email notifications

Email notifications are handled asynchronously so that email delivery does not unnecessarily block the main API response.

### Event visibility

Public event discovery is designed to return published upcoming events. Organizer event management uses a separate endpoint to retrieve the organizer's own events.

## Environment and Security

- Keep `.env` out of version control.
- Use strong, unique secrets in production.
- Restrict database access appropriately.
- Configure production CORS origins.
- Do not expose SMTP credentials, database connection strings, or JWT secrets in frontend code.

## Future Improvements

- Complete and thoroughly test the draft/publish workflow.
- Deploy the frontend to a production hosting provider.
- Add automated backend and frontend tests.
- Improve booking history and cancellation workflows.
- Add payment gateway integration.
- Add more advanced organizer analytics.

## Author

**Junkar Naim**

- GitHub: https://github.com/junkarnaim
- LinkedIn: https://linkedin.com/in/junkar-naim-14773a249/

---

Built as a full-stack development portfolio project using React, Node.js, Express.js, and MongoDB.