const express = require("express");
const authRoutes = require("./routes/authRoutes.js");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

// Middleware
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);

module.exports = app;
