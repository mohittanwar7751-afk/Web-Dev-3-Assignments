 # Eventify – Event Management & Ticket Booking System

Eventify is a full-stack MERN application that allows users to discover events, book tickets, and manage their bookings. Organizers can create and manage events, monitor bookings, and view attendee information through a dedicated dashboard.

## Features

### Authentication & Authorization
- User registration and login
- JWT-based authentication
- Password hashing using bcrypt
- Role-based access for attendees, organizers, and admins

### Attendee Features
- Browse and search events
- Filter events by category
- View event details
- Book event tickets
- Demo payment confirmation
- QR-code ticket generation
- View booking history
- Cancel eligible bookings

### Organizer Features
- Create, update, and delete events
- View organizer dashboard and event statistics
- View attendee lists for events
- Monitor event bookings

### Additional Features
- QR-code-based digital tickets
- Organizer analytics dashboard
- Ticket availability management

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Postman |
| Ticket Generation | QR Code |

## Project Structure

```text
Eventify/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
├── postman/
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB
- Git

### 1. Clone the repository

```bash
git clone https://github.com/mohittanwar7751-afk/Web-Dev-3-Assignments.git
cd Web-Dev-3-Assignments
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/eventify
JWT_SECRET=your_secret_key
```

Add any other environment variables required by your backend configuration.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## API Testing

The backend REST APIs can be tested using Postman.

Main API areas:
- Authentication
- Events
- Bookings
- Payment confirmation

## Payment Information

The current project uses a **demo payment flow**. It simulates payment confirmation and generates a QR-code ticket. It does not process real monetary transactions.

## Future Enhancements

- Integration with a real payment gateway
- Email notifications and booking confirmations
- QR-code scanning and ticket verification
- Deployment with production database configuration

## Author

**Mohit Tanwar**

B.Tech – Computer Science and Engineering (AI & ML)

## License

This project was developed for academic purposes.