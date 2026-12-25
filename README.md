# Scalable Real-Time Chat System

A backend-focused real-time chat application built using Node.js, Express.js, MongoDB, and Socket.IO. The project aims to implement secure authentication, real-time messaging, background job processing, and scalable backend architecture.

## Tech Stack

- **Runtime:** Node.js
- **Backend Framework:** Express.js
- **Database:** MongoDB Atlas
- **ODM:** Mongoose
- **Authentication:** JSON Web Tokens (JWT)
- **Password Hashing:** bcryptjs
- **Real-Time Communication:** Socket.IO (planned)
- **Queue Management:** BullMQ (planned)
- **In-Memory Data Store:** Redis (planned)
- **Containerization:** Docker (planned)

## Current Features

### Authentication

- User registration with input validation.
- Password hashing using bcryptjs.
- User login with email and password.
- JWT-based access token authentication.
- Short-lived access tokens (15 minutes).
- Refresh tokens with a 7-day expiration.
- Separate secrets for access and refresh tokens.
- Refresh token storage in MongoDB.
- Protected routes using authentication middleware.
- Get currently authenticated user.
- Generate new access tokens using refresh tokens.
- Logout with refresh token invalidation.

### Authentication Security

- Passwords are never returned in API responses.
- Invalid email and password use the same login error message.
- Protected endpoints require a valid Bearer access token.
- Invalid and expired refresh tokens are rejected.

## Project Structure

```text
project/
├── config/
│   └── db.js
├── models/
│   └── User.js
├── controllers/
│   └── authController.js
├── routes/
│   └── authRoutes.js
├── middleware/
│   └── authMiddleware.js
├── app.js
├── server.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the root directory.

```env
PORT=5000
CONNECTION_STRING=your_mongodb_connection_string
JWT_SECRET=your_access_token_secret
JWT_REFRESH_SECRET=your_refresh_token_secret
```

Use different, strong secrets for access and refresh tokens. Never commit your actual `.env` file.

### 4. Start the application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The server connects to MongoDB before starting to listen for requests.

## API Documentation

Base URL:

```text
http://localhost:5000
```

### Authentication Routes

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Not required |
| POST | `/api/auth/login` | Login and generate tokens | Not required |
| GET | `/api/auth/me` | Get authenticated user details | Access token |
| POST | `/api/auth/refresh` | Generate a new access token | Refresh token |
| POST | `/api/auth/logout` | Invalidate refresh token | Refresh token |

### Authorization

Protected REST API requests use the following header:

```text
Authorization: Bearer <access_token>
```

The refresh and logout endpoints receive the refresh token in the JSON request body.

### Example Registration Request

```json
{
  "name": "Dhanu",
  "email": "dhanu@gmail.com",
  "password": "pass1234"
}
```

### Example Login Request

```json
{
  "email": "dhanu@gmail.com",
  "password": "pass1234"
}
```

### Example Refresh Request

```json
{
  "refreshToken": "<refresh_token>"
}
```

### Example Logout Request

```json
{
  "refreshToken": "<refresh_token>"
}
```

## Token Management

| Token | Expiration | Purpose |
|---|---|---|
| Access Token | 15 minutes | Authenticate protected API requests |
| Refresh Token | 7 days | Generate new access tokens |

The access token contains the user's MongoDB ID in its JWT payload.

The refresh token is stored in MongoDB and checked against the stored value during refresh and logout operations.

## Testing

All implemented authentication endpoints have been tested using **Postman**.

Test scenarios include:

- Successful user registration.
- Duplicate email registration.
- Password validation.
- Successful login.
- Invalid login credentials.
- Accessing protected routes with valid and invalid tokens.
- Refreshing access tokens.
- Invalid and expired refresh tokens.
- Logging out and invalidating refresh tokens.

## Development Roadmap

- [x] Node.js and Express setup
- [x] MongoDB Atlas connection
- [x] User registration and login
- [x] Password hashing
- [x] JWT access token authentication
- [x] Refresh token implementation
- [x] Authentication middleware
- [x] Current user endpoint
- [x] Logout and token invalidation
- [x] Separate Express application and HTTP server
- [ ] User management APIs
- [ ] Private chat APIs
- [ ] Message APIs and pagination
- [ ] Socket.IO real-time messaging
- [ ] Group chats and message status
- [ ] Redis integration
- [ ] BullMQ background jobs
- [ ] Reliability and security enhancements
- [ ] Automated testing
- [ ] Docker and deployment

## Future Enhancements

- Real-time one-to-one and group messaging.
- Online and offline user presence.
- Typing indicators.
- Message delivery and read receipts.
- Offline message delivery.
- Background job processing with BullMQ.
- Redis-based scaling.
- File and image processing.
- Automated testing and CI/CD.

## Project Status

**Current Stage:** Layer 1 – Authentication completed.

This is an actively developed backend learning project. Additional features will be implemented incrementally and documented as development progresses.