const { Record } = require('../models/Record');

/**
 * Build a Mongoose filter object from query params
 */
const buildFilter = ({ type, category, startDate, endDate, search }) => {
  const filter = {};

  if (type) filter.type = type;
  if (category) filter.category = category.toLowerCase();

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) filter.date.$gte = new Date(startDate);
    if (endDate) {
      // Include the full end day
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  if (search) {
    // Search in notes or category
    filter.$or = [
      { notes: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }

  return filter;
};

/**
 * Get all records with filtering and pagination
 */
const getAllRecords = async (queryParams) => {
  const { page = 1, limit = 10, sortBy = 'date', sortOrder = 'desc' } = queryParams;

  const filter = buildFilter(queryParams);
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  const [records, total] = await Promise.all([
    Record.find(filter)
      .populate('createdBy', 'name email role')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Record.countDocuments(filter),
  ]);

  return {
    records,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit)),
    },
  };
};

/**
 * Get a single record by ID
 */
const getRecordById = async (id) => {
  const record = await Record.findById(id).populate('createdBy', 'name email role');
  if (!record) {
    const err = new Error('Record not found.');
    err.statusCode = 404;
    throw err;
  }
  return record;
};

/**
 * Create a new financial record
 */
const createRecord = async (data, userId) => {
  const record = await Record.create({ ...data, createdBy: userId });
  return record.populate('createdBy', 'name email role');
};

/**
 * Update an existing record
 */
const updateRecord = async (id, data) => {
  const allowedFields = ['amount', 'type', 'category', 'date', 'notes'];
  const filtered = {};
  allowedFields.forEach((f) => {
    if (data[f] !== undefined) filtered[f] = data[f];
  });

  const record = await Record.findByIdAndUpdate(id, filtered, {
    new: true,
    runValidators: true,
  }).populate('createdBy', 'name email role');

  if (!record) {
    const err = new Error('Record not found.');
    err.statusCode = 404;
    throw err;
  }

  return record;
};

/**
 * Soft delete a record (sets isDeleted: true).
 * Uses collection.updateOne to bypass all Mongoose hooks — required because
 * findOneAndUpdate is in our pre-hook list (adds isDeleted:false filter),
 * which would prevent finding the record to mark it deleted.
 */
const deleteRecord = async (id) => {
  const mongoose = require('mongoose');
  let objectId;
  try {
    objectId = new mongoose.Types.ObjectId(id);
  } catch {
    const err = new Error('Invalid record ID.');
    err.statusCode = 400;
    throw err;
  }

  const result = await Record.collection.updateOne(
    { _id: objectId, isDeleted: false },
    { $set: { isDeleted: true } }
  );

  if (result.matchedCount === 0) {
    const err = new Error('Record not found.');
    err.statusCode = 404;
    throw err;
  }
};

module.exports = { getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord };
