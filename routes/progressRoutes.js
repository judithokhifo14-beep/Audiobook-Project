const express = require('express');
const router = express.Router();
const {
  saveProgress,
  getProgress,
  getContinueListening
} = require('../Controllers/progressController');
const protect = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', getContinueListening);
router.post('/:bookId', saveProgress);
router.get('/:bookId', getProgress);

module.exports = router;