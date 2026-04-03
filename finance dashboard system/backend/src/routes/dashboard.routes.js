const express = require('express');
const router = express.Router();

const {
  getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity,
} = require('../controllers/dashboard.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');

// All dashboard routes require authentication
router.use(protect);

// GET /api/dashboard/summary  — analyst + admin
router.get('/summary', authorize('admin', 'analyst'), getSummary);

// GET /api/dashboard/category-totals  — analyst + admin
router.get('/category-totals', authorize('admin', 'analyst'), getCategoryTotals);

// GET /api/dashboard/monthly-trends?months=12  — analyst + admin
router.get('/monthly-trends', authorize('admin', 'analyst'), getMonthlyTrends);

// GET /api/dashboard/recent?limit=10  — all authenticated roles
router.get('/recent', getRecentActivity);

module.exports = router;
