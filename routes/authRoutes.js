const express = require("express");
const router = express.Router();

const loginLimiter = require('../middleware/loginLimiter');

const { register, login } = require("../Controllers/authController.js");

const protect = require("../middleware/authMiddleware");

router.post('/register', loginLimiter, register);
router.post('/login', loginLimiter, login);

// test route: only works with a valid token
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;
