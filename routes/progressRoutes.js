const express = require("express");
const router = express.Router();
const {
  saveProgress,
  getProgress,
} = require("../Controller/progressController");
const protect = require("../middleware/authMiddleware");

router.use(protect);

router.post("/:bookId", saveProgress);
router.get("/:bookId", getProgress);

module.exports = router;
