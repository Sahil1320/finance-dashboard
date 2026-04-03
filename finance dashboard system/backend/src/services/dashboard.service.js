const { Record } = require('../models/Record');

/**
 * Overall financial summary: total income, expenses, net balance
 */
const getSummary = async () => {
  const result = await Record.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const summary = { totalIncome: 0, totalExpenses: 0, incomeCount: 0, expenseCount: 0 };

  result.forEach(({ _id, total, count }) => {
    if (_id === 'income') {
      summary.totalIncome = parseFloat(total.toFixed(2));
      summary.incomeCount = count;
    } else if (_id === 'expense') {
      summary.totalExpenses = parseFloat(total.toFixed(2));
      summary.expenseCount = count;
    }
  });

  summary.netBalance = parseFloat((summary.totalIncome - summary.totalExpenses).toFixed(2));
  summary.totalRecords = summary.incomeCount + summary.expenseCount;

  return summary;
};

/**
 * Category-wise totals broken down by type
 */
const getCategoryTotals = async () => {
  const result = await Record.aggregate([
    { $match: { isDeleted: false } },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: '$_id.category',
        breakdown: {
          $push: {
            type: '$_id.type',
            total: { $round: ['$total', 2] },
            count: '$count',
          },
        },
        categoryTotal: { $sum: '$total' },
      },
    },
    {
      $project: {
        _id: 0,
        category: '$_id',
        breakdown: 1,
        categoryTotal: { $round: ['$categoryTotal', 2] },
      },
    },
    { $sort: { categoryTotal: -1 } },
  ]);

  return result;
};

/**
 * Monthly income vs expense trends for the past N months
 */
const getMonthlyTrends = async (months = 12) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months + 1);
  startDate.setDate(1);
  startDate.setHours(0, 0, 0, 0);

  const result = await Record.aggregate([
    {
      $match: {
        isDeleted: false,
        date: { $gte: startDate },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    {
      $group: {
        _id: { year: '$_id.year', month: '$_id.month' },
        entries: {
          $push: {
            type: '$_id.type',
            total: { $round: ['$total', 2] },
            count: '$count',
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        year: '$_id.year',
        month: '$_id.month',
        entries: 1,
      },
    },
    { $sort: { year: 1, month: 1 } },
  ]);

  // Normalize into a flat income/expense structure per month
  return result.map(({ year, month, entries }) => {
    const row = { year, month, income: 0, expense: 0, incomeCount: 0, expenseCount: 0 };
    entries.forEach(({ type, total, count }) => {
      if (type === 'income') { row.income = total; row.incomeCount = count; }
      if (type === 'expense') { row.expense = total; row.expenseCount = count; }
    });
    row.net = parseFloat((row.income - row.expense).toFixed(2));
    return row;
  });
};

/**
 * Most recent N records
 */
const getRecentActivity = async (limit = 10) => {
  return Record.find()
    .populate('createdBy', 'name email')
    .sort({ date: -1 })
    .limit(parseInt(limit));
};

module.exports = { getSummary, getCategoryTotals, getMonthlyTrends, getRecentActivity };
