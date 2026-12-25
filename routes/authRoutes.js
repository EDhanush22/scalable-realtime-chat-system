const express = require("express");
const { registerUser, loginUser, logout, refreshToken, getMe } = require("../controllers/authController.js");
const { protect } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logout);
router.post("/refresh", refreshToken);
router.get("/me", protect, getMe);

module.exports = router;