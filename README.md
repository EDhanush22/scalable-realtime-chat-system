# Scalable Real-Time Chat System

A backend-focused real-time chat application built using Node.js, Express.js, MongoDB, and Socket.IO. The project aims to implement secure authentication, private messaging, real-time communication, background job processing, and scalable backend architecture.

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

### 1. Authentication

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

### 2. Authentication Security

- Passwords are never returned in API responses.
- Invalid email and password use the same login error message.
- Protected endpoints require a valid Bearer access token.
- Invalid and expired refresh tokens are rejected.
- User identity is obtained from the verified access token through authentication middleware.

### 3. Chat Management

- Create private one-to-one chats between users.
- Check whether a private chat already exists before creating a new one.
- Prevent duplicate one-to-one chat creation.
- Retrieve all chats associated with the authenticated user.
- Store chat participants using MongoDB ObjectId references.
- Maintain a reference to the latest message in each chat.
- Verify chat participation before allowing chat-related operations.

### 4. Message Management

- Send messages within an existing chat.
- Automatically identify the sender through authentication middleware.
- Associate each message with its chat and sender.
- Store messages separately from chat documents.
- Update the chat's latest message reference whenever a new message is sent.
- Retrieve all messages belonging to a specific chat.
- Return messages in chronological order.
- Validate chat IDs before database queries.
- Prevent non-participants from accessing chat messages.

## Project Structure

```text
chat-backend/
├── config/
│   └── db.js
├── models/
│   ├── User.js
│   ├── Chat.js
│   └── Message.js
├── controllers/
│   ├── authController.js
│   ├── chatController.js
│   └── messageController.js
├── routes/
│   ├── authRoutes.js
│   ├── chatRoutes.js
│   └── messageRoutes.js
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
git clone https://github.com/EDhanush22/scalable-realtime-chat-system.git
cd scalable-realtime-chat-system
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

### 1. Authentication Routes

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Not required |
| POST | `/api/auth/login` | Login and generate tokens | Not required |
| GET | `/api/auth/me` | Get authenticated user details | Access token |
| POST | `/api/auth/refresh` | Generate a new access token | Refresh token |
| POST | `/api/auth/logout` | Invalidate refresh token | Refresh token |

### 2. Chat Routes

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/chats` | Create or retrieve an existing private chat | Access token |
| GET | `/api/chats` | Retrieve all chats of the authenticated user | Access token |

### 3. Message Routes

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/messages` | Send a message to a chat | Access token |
| GET | `/api/messages/:chatId` | Retrieve all messages from a specific chat | Access token |

## Authorization

Protected REST API requests use the following header:

```text
Authorization: Bearer <access_token>
```

The refresh and logout endpoints receive the refresh token in the JSON request body.

## Example API Requests

### 1. User Registration

**POST** `/api/auth/register`

```json
{
  "name": "Dhanu",
  "email": "dhanu@gmail.com",
  "password": "pass1234"
}
```

### 2. User Login

**POST** `/api/auth/login`

```json
{
  "email": "dhanu@gmail.com",
  "password": "pass1234"
}
```

### 3. Refresh Token

**POST** `/api/auth/refresh`

```json
{
  "refreshToken": "<refresh_token>"
}
```

### 4. Logout

**POST** `/api/auth/logout`

```json
{
  "refreshToken": "<refresh_token>"
}
```

### 5. Create Private Chat

**POST** `/api/chats`

Authorization: Bearer access token of the logged-in user.

```json
{
  "userId": "<other_user_mongodb_id>"
}
```

The `userId` represents the other participant's MongoDB User ID. The logged-in user's ID is obtained from the access token.

If a private chat between the two users already exists, the existing chat is returned instead of creating a duplicate.

### 6. Fetch User Chats

**GET** `/api/chats`

Authorization: Bearer access token.

No request body is required.

Returns all chats in which the authenticated user is a participant.

### 7. Send Message

**POST** `/api/messages`

Authorization: Bearer access token.

```json
{
  "chatId": "<chat_mongodb_id>",
  "content": "Hello! How are you?"
}
```

The sender is automatically identified using the authenticated user's ID.

### 8. Fetch Messages

**GET** `/api/messages/:chatId`

Example:

```text
GET /api/messages/<chat_mongodb_id>
```

Authorization: Bearer access token.

No request body is required.

Returns all messages belonging to the specified chat in chronological order. Only participants of that chat can retrieve its messages.

## Database Models

### User Model

Stores user information and authentication details.

Key fields:

- `name`
- `email`
- `password`
- `refreshToken`

### Chat Model

Stores private chat information.

Key fields:

- `participants` – Array of User ObjectId references.
- `isGroupChat` – Indicates whether the chat is a group chat.
- `groupName` – Group name field.
- `latestMessage` – Reference to the latest Message document.

### Message Model

Stores individual chat messages.

Key fields:

- `chat` – Reference to the Chat document.
- `sender` – Reference to the User document.
- `content` – Message text.

Chat and Message documents are stored separately. A single chat can contain multiple messages, and each message belongs to one chat.

## Token Management

| Token | Expiration | Purpose |
|---|---|---|
| Access Token | 15 minutes | Authenticate protected API requests |
| Refresh Token | 7 days | Generate new access tokens |

The access token contains the user's MongoDB ID in its JWT payload.

The refresh token is stored in MongoDB and checked against the stored value during refresh and logout operations.

## Testing

Implemented authentication, chat, and message endpoints have been tested using **Postman**.

### Authentication Testing

- Successful user registration.
- Duplicate email registration.
- Password validation.
- Successful login.
- Invalid login credentials.
- Accessing protected routes with valid and invalid tokens.
- Refreshing access tokens.
- Invalid and expired refresh tokens.
- Logging out and invalidating refresh tokens.

### Chat Management Testing

- Successful private chat creation.
- Returning an existing chat instead of creating duplicates.
- Fetching chats for the authenticated user.
- Invalid authentication handling.

### Message Management Testing

- Sending messages to an existing chat.
- Invalid chat ID validation.
- Handling nonexistent chats.
- Preventing non-participants from accessing chat messages.
- Retrieving all messages in chronological order.
- Fetching messages using either participant's access token.

## Development Roadmap

### Layer 1 – Authentication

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

### Layer 2 – Chat and Message Management

- [x] Chat Model
- [x] Message Model
- [x] Create private chat API
- [x] Prevent duplicate private chats
- [x] Fetch user chats API
- [x] Send message API
- [x] Fetch messages API
- [x] Chat participant authorization

### Layer 3 – Real-Time Communication

- [ ] Socket.IO setup
- [ ] Socket authentication using JWT
- [ ] Real-time one-to-one messaging
- [ ] Socket.IO rooms
- [ ] Online and offline user presence
- [ ] Typing indicators
- [ ] Message delivery and read receipts

### Layer 4 – Scalability and Background Processing

- [ ] Redis integration
- [ ] BullMQ background jobs
- [ ] Offline message delivery
- [ ] Background notification processing
- [ ] Reliability and security enhancements

### Layer 5 – Production Readiness

- [ ] Message pagination
- [ ] Group chat functionality
- [ ] File and image processing
- [ ] Automated testing
- [ ] Docker containerization
- [ ] CI/CD integration
- [ ] Deployment

## Future Enhancements

- Real-time one-to-one and group messaging.
- Online and offline user presence.
- Typing indicators.
- Message delivery and read receipts.
- Offline message delivery.
- Background job processing with BullMQ.
- Redis-based scaling.
- File and image sharing.
- Automated testing and CI/CD.

## Project Status

**Current Stage:** Layer 2 – Chat and Message Management completed.

Implemented so far:

- Layer 1 – Authentication and Authorization
- Layer 2 – Private Chat and Message Management

**Next Stage:** Layer 3 – Real-Time Communication using Socket.IO.

This is an actively developed backend learning project. Features are implemented incrementally, tested using Postman, and documented as development progresses.