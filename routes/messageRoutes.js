const express = require("express");
const router = express.Router();

const { sendMessage } = require("../controllers/messageController.js");
const { protect } = require("../middleware/authMiddleware.js");

router.post("/", protect, sendMessage);

module.exports = router;