import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { TOKEN_COOKIE } from '../utils/generateToken.js';

/**
 * Requires a logged-in user. Reads the JWT from the auth cookie, verifies it,
 * loads the user and puts it on req.user. Otherwise responds 401 (or 403 for
 * a banned account).
 *
 * @example router.get('/me', protect, getMe);
 */
export const protect = async (req, res, next) => {
  const token = req.cookies?.[TOKEN_COOKIE];
  if (!token) {
    throw new ApiError(401, 'Not authenticated');
  }

  // Throws JsonWebTokenError / TokenExpiredError, which errorHandler turns
  // into a 401. Only accept the algorithm we sign with.
  const { id } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });

  // Load fresh from the database so a deleted or banned user loses access
  // right away, even though their token is still valid
  const user = await User.findById(id);
  if (!user) {
    throw new ApiError(401, 'Not authenticated');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Account disabled');
  }

  req.user = user;
  next();
};

/**
 * Allows only the given roles. Use after protect.
 *
 * @example router.delete('/:id', protect, authorize('admin'), deleteUser);
 */
export const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Not authenticated');
    }
    if (!roles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to do this');
    }
    next();
  };
