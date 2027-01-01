const express = require("express");
const router = express.Router();

const { createChat } = require("../controllers/chatController.js");
const { protect } = require("../middleware/authMiddleware.js");

router.post("/", protect, createChat);

module.exports = router;