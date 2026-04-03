const userService = require('../services/user.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * GET /api/users
 * Admin only — list all users
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers();
    return sendSuccess(res, 200, 'Users fetched successfully', { users, count: users.length });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/users/:id
 * Admin only — get user by ID
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    return sendSuccess(res, 200, 'User fetched successfully', { user });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/users/:id
 * Admin only — update user name/email
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    return sendSuccess(res, 200, 'User updated successfully', { user });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/users/:id
 * Admin only — hard delete user
 */
const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id, req.user._id);
    return sendSuccess(res, 200, 'User deleted successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/users/:id/role
 * Admin only — change user role
 */
const updateRole = async (req, res, next) => {
  try {
    const user = await userService.updateRole(req.params.id, req.body.role, req.user._id);
    return sendSuccess(res, 200, 'User role updated successfully', { user });
  } catch (err) {
    next(err);
  }
};

/**
 * PATCH /api/users/:id/status
 * Admin only — activate/deactivate user
 */
const updateStatus = async (req, res, next) => {
  try {
    const user = await userService.updateStatus(req.params.id, req.body.isActive, req.user._id);
    return sendSuccess(res, 200, `User ${req.body.isActive ? 'activated' : 'deactivated'} successfully`, { user });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, updateRole, updateStatus };
