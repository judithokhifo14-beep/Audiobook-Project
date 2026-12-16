const express = require('express');
const router = express.Router();
const { getReports, dismissReport } = require('../controllers/reportController');
const protect = require('../middleware/authMiddleware');
const adminOnly = require('../middleware/adminMiddleware');

// everything here is for admins only
router.use(protect, adminOnly);

router.get('/', getReports);
router.delete('/:id', dismissReport);

module.exports = router;