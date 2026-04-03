const dashboardService = require('../services/dashboard.service');
const { sendSuccess } = require('../utils/response');

/**
 * GET /api/dashboard/summary
 * Analyst + Admin — overall totals and net balance
 */
const getSummary = async (req, res, next) => {
  try {
    const summary = await dashboardService.getSummary();
    return sendSuccess(res, 200, 'Dashboard summary fetched', { summary });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/category-totals
 * Analyst + Admin — breakdown by category
 */
const getCategoryTotals = async (req, res, next) => {
  try {
    const categories = await dashboardService.getCategoryTotals();
    return sendSuccess(res, 200, 'Category totals fetched', { categories });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/monthly-trends?months=12
 * Analyst + Admin — monthly income vs expense for last N months
 */
const getMonthlyTrends = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 12;
    if (months < 1 || months > 60) {
      return sendSuccess(res, 400, 'months must be between 1 and 60');
    }
    const trends = await dashboardService.getMonthlyTrends(months);
    return sendSuccess(res, 200, 'Monthly trends fetched', { months, trends });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/dashboard/recent?limit=10
 * All authenticated roles — recent financial activity
 */
const getRecentActivity = async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50); // cap at 50
    const records = await dashboardService.getRecentActivity(limit);
    return sendSuccess(res, 200, 'Recent activity fetched', { records, count: records.length });
  } catch (err) {
    next(err);
  }
};

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity };
