const express = require("express");
const router = express.Router();
const { register, login } = require("../Controllers/authcontroller.js");
const protect = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);

// test route: only works with a valid token
router.get("/me", protect, (req, res) => {
  res.json(req.user);
});

module.exports = router;
