const authService = require('../services/auth.service');
const { sendSuccess, sendError } = require('../utils/response');

/**
 * POST /api/auth/register
 * Public — creates a new user with viewer role
 */
const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);
    return sendSuccess(res, 201, 'Registration successful', { user, token });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 * Public — authenticates and returns JWT
 */
const login = async (req, res, next) => {
  try {
    const { user, token } = await authService.login(req.body);
    return sendSuccess(res, 200, 'Login successful', { user, token });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 * Protected — returns current authenticated user
 */
const getMe = async (req, res, next) => {
  try {
    return sendSuccess(res, 200, 'User profile fetched', { user: req.user });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
