const express = require('express');
const router = express.Router();

const {
  getAllRecords, getRecordById, createRecord, updateRecord, deleteRecord,
} = require('../controllers/record.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const { createRecordValidator, updateRecordValidator } = require('../validators/record.validator');

// All record routes require authentication
router.use(protect);

// GET /api/records   — viewer, analyst, admin
router.get('/', getAllRecords);

// GET /api/records/:id  — viewer, analyst, admin
router.get('/:id', getRecordById);

// POST /api/records  — admin only
router.post('/', authorize('admin'), createRecordValidator, validate, createRecord);

// PUT /api/records/:id  — admin only
router.put('/:id', authorize('admin'), updateRecordValidator, validate, updateRecord);

// DELETE /api/records/:id  — admin only (soft delete)
router.delete('/:id', authorize('admin'), deleteRecord);

module.exports = router;
