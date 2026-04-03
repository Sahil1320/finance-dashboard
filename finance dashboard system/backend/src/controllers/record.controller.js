const recordService = require('../services/record.service');
const { sendSuccess } = require('../utils/response');

/**
 * GET /api/records
 * All authenticated roles — list records with filters and pagination
 * Query: type, category, startDate, endDate, search, page, limit, sortBy, sortOrder
 */
const getAllRecords = async (req, res, next) => {
  try {
    const result = await recordService.getAllRecords(req.query);
    return sendSuccess(res, 200, 'Records fetched successfully', result);
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/records/:id
 * All authenticated roles
 */
const getRecordById = async (req, res, next) => {
  try {
    const record = await recordService.getRecordById(req.params.id);
    return sendSuccess(res, 200, 'Record fetched successfully', { record });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/records
 * Admin only
 */
const createRecord = async (req, res, next) => {
  try {
    const record = await recordService.createRecord(req.body, req.user._id);
    return sendSuccess(res, 201, 'Record created successfully', { record });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/records/:id
 * Admin only
 */
const updateRecord = async (req, res, next) => {
  try {
    const record = await recordService.updateRecord(req.params.id, req.body);
    return sendSuccess(res, 200, 'Record updated successfully', { record });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/records/:id
 * Admin only — soft delete
 */
const deleteRecord = async (req, res, next) => {
  try {
    await recordService.deleteRecord(req.params.id);
    return sendSuccess(res, 200, 'Record deleted successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord };
