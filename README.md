

# EventAura – Full-Stack Event Booking Platform

EventAura is a full-stack event booking platform where users can discover upcoming events, create accounts, and reserve tickets. Organizers can create and manage events through a dedicated dashboard.

Built with React, Node.js, Express.js, and MongoDB, the platform features JWT authentication, role-based authorization, atomic seat allocation, booking management, and asynchronous email notifications.

## Live Demo

- **Frontend:** https://event-booking-api-rust.vercel.app/
- **Backend API:** https://event-booking-api-mul7.onrender.com
- **Database:** MongoDB Atlas

## Features

### Customer Features
- User registration and login.
- JWT-based authentication.
- Browse published upcoming events.
- Search events by title and location.
- View individual event details.
- Select ticket quantities and book tickets.
- View booking history and booking references.
- Responsive interface with dark and light themes.

### Organizer Features
- Organizer registration with an invite code.
- Dedicated organizer dashboard.
- Create and manage events.
- Edit event details.
- Delete events when permitted by booking constraints.
- Manage event information and view dashboard statistics.

### Backend Features
- RESTful API built with Express.js.
- MongoDB database integration using Mongoose.
- Password hashing with bcrypt.
- JWT authentication and role-based access control.
- Request validation using Zod.
- Security headers with Helmet.
- Atomic seat allocation to reduce overbooking.
- Pagination for event listings.
- Asynchronous email notification queue.
- Email templates using Nodemailer.
- Organizer ownership verification.

## Tech Stack

**Frontend**
- React
- Vite
- React Router DOM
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

**Infrastructure**
- MongoDB Atlas – Database hosting
- Render – Backend hosting
- Vercel – Frontend hosting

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
- MongoDB Atlas account or local MongoDB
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

### 3. Configure backend environment variables

Create a `.env` file in the project root.

```env
PORT=5001
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
```

Configure any additional organizer invite-code and SMTP variables required by the backend source code.

Never commit real credentials or `.env` files.

### 4. Start the backend

```bash
npm run dev
```

Backend API:

```text
http://localhost:5001
```

### 5. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

### 6. Configure frontend API URL

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5001/api
```

### 7. Start the frontend

```bash
npm run dev
```

Frontend:

```text
http://localhost:5173
```

### 8. Build the frontend

```bash
npm run build
```

The production build is generated inside `client/dist`.

## API Documentation

All API routes are prefixed with `/api`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API health |
| POST | `/api/auth/register` | Register customer |
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/events` | Browse published events |
| GET | `/api/events/:id` | Get event details |
| GET | `/api/events/my-events` | Get organizer's events |
| POST | `/api/events` | Create event |
| PATCH | `/api/events/:id` | Update event |
| DELETE | `/api/events/:id` | Delete event |
| POST | `/api/bookings` | Book event tickets |
| GET | `/api/bookings/my-bookings` | Get customer bookings |

Protected endpoints require a valid JWT token and appropriate user role.

## Important Implementation Details

### Authentication
JWT-based authentication protects private routes. Role-based middleware separates customer and organizer permissions.

### Atomic Seat Allocation
The booking process uses database-level atomic updates to reserve available seats and reduce the risk of overbooking during concurrent booking requests.

### Booking Management
Customers can reserve tickets and view their booking references, ticket quantities, and booking information.

**Note:** The current booking implementation does not include a payment gateway or actual payment processing.

### Email Notifications
Email notifications are handled asynchronously using Nodemailer and a background queue.

### Event Visibility
Public event listings show published upcoming events. Organizers can retrieve and manage their own events through protected routes.

## Production Verification

The following production workflows have been tested successfully:

- Customer registration and login.
- Browse published events.
- View event details.
- Book event tickets.
- Booking confirmation and reference generation.
- Customer dashboard booking history.
- Frontend and backend production connectivity.

Ticket reservations are supported. Online payment processing is not currently implemented.

## Future Improvements

- Payment gateway integration.
- Automated frontend and backend tests.
- Improved booking cancellation workflows.
- Expanded organizer analytics.
- Production monitoring and error handling.

## Author

**Junkar Naim**

- GitHub: https://github.com/junkarnaim
- LinkedIn: https://linkedin.com/in/junkar-naim-14773a249/

---

Built as a full-stack development portfolio project using React, Node.js, Express.js, and MongoDB.

