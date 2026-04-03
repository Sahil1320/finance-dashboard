const express = require('express');
const router = express.Router();

const {
  getAllUsers, getUserById, updateUser, deleteUser, updateRole, updateStatus,
} = require('../controllers/user.controller');
const protect = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  updateUserValidator, updateRoleValidator, updateStatusValidator,
} = require('../validators/user.validator');

// All user routes require authentication + admin role
router.use(protect, authorize('admin'));

// GET /api/users
router.get('/', getAllUsers);

// GET /api/users/:id
router.get('/:id', getUserById);

// PUT /api/users/:id  — update name/email
router.put('/:id', updateUserValidator, validate, updateUser);

// DELETE /api/users/:id
router.delete('/:id', deleteUser);

// PATCH /api/users/:id/role  — change role
router.patch('/:id/role', updateRoleValidator, validate, updateRole);

// PATCH /api/users/:id/status  — activate/deactivate
router.patch('/:id/status', updateStatusValidator, validate, updateStatus);

module.exports = router;
