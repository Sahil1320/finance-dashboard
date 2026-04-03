const { sendError } = require('../utils/response');

/**
 * Role-based access control middleware factory.
 * Usage: authorize('admin') or authorize('admin', 'analyst')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'Authentication required.');
    }

    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}.`
      );
    }

    next();
  };
};

module.exports = authorize;
