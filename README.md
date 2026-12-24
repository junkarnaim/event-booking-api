# EventAura – Full-Stack Event Booking Platform

A full-stack event booking platform built with **React, Node.js, Express.js, and MongoDB**. EventAura enables users to discover events, authenticate securely, manage events, and book tickets through a RESTful backend API.

The application combines a modern React frontend with a backend designed around secure authentication, role-based authorization, concurrency-safe seat allocation, and asynchronous email notifications.

**Developer:** Junkar Naim

**Repository:** https://github.com/junkarnaim/event-booking-api

---

## 🚀 Features

### Frontend – EventAura

- Modern, responsive React interface.
- Liquid Glass-inspired UI design.
- Dark and light theme support.
- Event discovery and browsing.
- Event search functionality.
- User registration and login.
- Authentication context management.
- Protected application routes.
- Initial dashboard implementation.
- Smooth animations using Framer Motion.
- Responsive navigation and interactive components.

### Authentication & Authorization

- Customer and organizer registration.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control.
- Organizer registration protected by an invite code.
- Authenticated user information retrieval.

### Event Management

- Create, view, update, and delete events.
- Public event listing and event details.
- Organizer ownership validation.
- Input validation and pagination.
- Prevent deletion of events with existing bookings.

### Ticket Booking

- Authenticated customer bookings.
- Automatic ticket price calculation.
- Unique booking reference generation.
- Available-seat tracking.
- Atomic seat allocation to prevent overselling.

### Email Notifications

- Booking confirmation emails.
- Event update notifications to confirmed customers.
- Background email processing using `setImmediate()`.
- Nodemailer SMTP integration.

---

## 🖥️ Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React | UI development |
| Vite | Frontend build tool |
| React Router DOM | Client-side routing |
| Axios | API communication |
| Tailwind CSS | Styling |
| Framer Motion | Animations |
| Lucide React | Icons |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| MongoDB Atlas | Cloud database |
| Mongoose | Object Data Modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Nodemailer | Email notifications |
| Helmet | HTTP security headers |
| Autocannon | Performance testing |
| Nodemon | Development server |

---

## 📁 Project Structure

```text
event-booking-api/
│
├── src/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   └── bookingController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Event.js
│   │   └── Booking.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── eventRoutes.js
│   │   └── bookingRoutes.js
│   │
│   ├── services/
│   │   ├── emailService.js
│   │   └── emailQueue.js
│   │
│   ├── app.js
│   └── server.js
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   └── package.json
│
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/junkarnaim/event-booking-api.git

cd event-booking-api
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

```env
PORT=5001

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_jwt_secret

ORGANIZER_INVITE_CODE=your_organizer_invite_code

SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_SECURE=true

SMTP_USER=your_email@gmail.com
SMTP_PASS=your_email_app_password
EMAIL_FROM=your_email@gmail.com
```

Replace the placeholder values with your actual credentials.

The application supports MongoDB Atlas as well as a local MongoDB connection.

**Security:** Never commit your `.env` file or expose database credentials, JWT secrets, or SMTP passwords.

### 4. Start the Backend

```bash
npm run dev
```

Backend API:

```text
http://localhost:5001
```

Health check:

```text
http://localhost:5001/api/health
```

### 5. Install Frontend Dependencies

Open another terminal:

```bash
cd client

npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Frontend development URL:

```text
http://localhost:5173
```

Make sure the frontend API configuration points to the running backend.

---

## 🔌 API Documentation

Base URL:

```text
http://localhost:5001
```

### Authentication Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/register-organizer` | Invite-code protected |
| GET | `/api/auth/me` | Authenticated |

### Event Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | `/api/events` | Public |
| GET | `/api/events/:id` | Public |
| POST | `/api/events` | Organizer |
| PATCH | `/api/events/:id` | Event owner |
| DELETE | `/api/events/:id` | Event owner |

### Booking Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | `/api/bookings` | Customer |
| GET | `/api/bookings/my-bookings` | Customer |

### Authentication Header

Protected endpoints require a JWT token.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 🔒 Concurrency Handling and Seat Allocation

One of the major challenges in an event booking system is preventing multiple customers from booking the same remaining seats.

A simple read-then-update implementation can introduce race conditions when multiple requests attempt to book tickets simultaneously.

EventAura uses MongoDB's atomic `findOneAndUpdate()` operation with an available-seat condition.

```javascript
const event = await Event.findOneAndUpdate(
  {
    _id: eventId,
    availableSeats: { $gte: numberOfTickets }
  },
  {
    $inc: { availableSeats: -numberOfTickets }
  },
  {
    returnDocument: "after"
  }
);
```

If the condition is not satisfied, the booking is rejected.

This prevents concurrent requests from allocating more seats than are available through this atomic operation.

If booking creation fails after seat allocation, the application attempts to restore the allocated seats.

**Important:** The current implementation uses atomic seat allocation and compensating updates, not a multi-document MongoDB transaction.

---

## 📧 Background Email Processing

Email notifications are handled asynchronously so booking and event update responses do not need to wait for SMTP processing.

The application uses:

- Nodemailer for SMTP communication.
- `setImmediate()` for scheduling background email jobs.
- Booking confirmation notifications.
- Event update notifications for confirmed customers.

The current email queue is in-memory. Persistent jobs, automatic retries, and guaranteed recovery after a server restart are not yet implemented.

---

## ⚡ Performance Testing

Performance tests were conducted locally using Autocannon against:

```text
GET /api/events
```

### Benchmark Results

| Metric | 20 Connections | 50 Connections | 100 Connections |
|---|---:|---:|---:|
| Test duration | 10 sec | 15 sec | 15 sec |
| Average latency | 5.08 ms | 13.58 ms | 28.31 ms |
| 97.5th percentile latency | 9 ms | 18 ms | 39 ms |
| Average requests/sec | 3,601 | 3,552 | 3,469 |
| Maximum latency | 57 ms | 60 ms | 103 ms |
| Total requests | ~40k | ~53k | ~52k |

### Test Commands

```bash
npx autocannon -c 20 -d 10 -p 1 http://localhost:5001/api/events

npx autocannon -c 50 -d 15 -p 1 http://localhost:5001/api/events

npx autocannon -c 100 -d 15 -p 1 http://localhost:5001/api/events
```

### Observations

- The API maintained approximately 3,469–3,601 requests per second across the tested connection levels.
- Average response latency increased with concurrency.
- Maximum observed latency was 103 ms.
- These measurements represent local development-machine results, not production capacity guarantees.

### Booking Concurrency Test

An isolated event was created with five available seats.

Ten simultaneous booking requests were submitted, each attempting to book one ticket.

| Result | Requests |
|---|---:|
| Successful bookings | 5 |
| Rejected bookings | 5 |
| Unexpected responses | 0 |
| Final available seats | 0 |

This test demonstrated that the application did not oversell the five available seats under the tested concurrent requests.

The GET performance benchmark and booking concurrency test are separate tests.

---

## ☁️ Deployment

The backend has been deployed using Render, with MongoDB Atlas as the cloud database.

| Component | Platform |
|---|---|
| Backend API | Render |
| Database | MongoDB Atlas |
| Frontend | Vite development environment |

Production frontend deployment and its production API configuration remain separate deployment tasks.

---

## 🛡️ Security Considerations

- Passwords are hashed before storage.
- JWT authentication protects private endpoints.
- Role-based middleware restricts customer and organizer operations.
- Helmet provides HTTP security headers.
- Zod validates incoming request data.
- Environment variables keep credentials outside source code.
- Organizer registration requires an invite code.

---


## 🔮 Future Improvements

- Complete customer booking history and management UI.
- Add attendee management for organizers.
- Integrate a secure payment gateway.
- Deploy the frontend to Vercel.
- Configure production frontend API endpoints.
- Replace the in-memory email queue with Redis and BullMQ.
- Add persistent background jobs and retry policies.
- Implement MongoDB transactions for multi-document booking consistency.
- Add automated unit and integration tests.
- Implement structured logging and monitoring.
- Perform production load testing.

## 🔮 Future Improvements

- Complete customer and organizer dashboard functionality.
- Add booking history and booking management UI.
- Implement event creation and editing forms.
- Integrate a payment gateway.
- Deploy the frontend to Vercel.
- Replace the in-memory email queue with Redis and BullMQ.
- Add retry policies and persistent background jobs.
- Use MongoDB transactions for multi-document booking consistency.
- Add automated unit and integration tests.
- Implement structured logging and monitoring.
- Perform production load testing.

---

## 📄 License

This project is developed as a full-stack engineering portfolio project and learning initiative.

---

**Developed by Junkar Naim**

- GitHub: https://github.com/junkarnaim
- Repository: https://github.com/junkarnaim/event-booking-api