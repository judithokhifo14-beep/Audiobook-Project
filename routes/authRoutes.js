const express = require("express");
const router = express.Router();

const loginLimiter = require('../middleware/loginLimiter');

const {
  register,
  login,
  deleteAccount,
  forgotPassword,
  resetPassword
} = require('../Controllers/authController');

const protect = require("../middleware/authMiddleware");

router.post('/register', loginLimiter, register);
router.post('/login', loginLimiter, login);

router.delete('/me', protect, loginLimiter, deleteAccount);
router.post('/forgot-password', loginLimiter, forgotPassword);
router.post('/reset-password', loginLimiter, resetPassword);

// test route: only works with a valid token
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;
