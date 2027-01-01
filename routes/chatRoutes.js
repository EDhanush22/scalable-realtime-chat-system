const express = require("express");
const router = express.Router();

const { createChat, getChats } = require("../controllers/chatController.js");
const { protect } = require("../middleware/authMiddleware.js");

router.post("/", protect, createChat);
router.get("/", protect, getChats);

module.exports = router;