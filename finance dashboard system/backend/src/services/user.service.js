const { User, ROLES } = require('../models/User');

/**
 * Get all users (admin view)
 */
const getAllUsers = async () => {
  return User.find().sort({ createdAt: -1 });
};

/**
 * Get a single user by ID
 */
const getUserById = async (id) => {
  const user = await User.findById(id);
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }
  return user;
};

/**
 * Update user name/email (admin only)
 */
const updateUser = async (id, updates) => {
  const allowedFields = ['name', 'email'];
  const filtered = {};
  allowedFields.forEach((f) => {
    if (updates[f] !== undefined) filtered[f] = updates[f];
  });

  const user = await User.findByIdAndUpdate(id, filtered, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  return user;
};

/**
 * Delete a user (hard delete, admin only)
 */
const deleteUser = async (id, requestingUserId) => {
  if (id === requestingUserId.toString()) {
    const err = new Error('You cannot delete your own account.');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findByIdAndDelete(id);
  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }
};

/**
 * Update role (admin only)
 */
const updateRole = async (id, role, requestingUserId) => {
  if (id === requestingUserId.toString()) {
    const err = new Error('You cannot change your own role.');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  );

  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  return user;
};

/**
 * Toggle active status (admin only)
 */
const updateStatus = async (id, isActive, requestingUserId) => {
  if (id === requestingUserId.toString()) {
    const err = new Error('You cannot deactivate your own account.');
    err.statusCode = 400;
    throw err;
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true }
  );

  if (!user) {
    const err = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  return user;
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser, updateRole, updateStatus };
