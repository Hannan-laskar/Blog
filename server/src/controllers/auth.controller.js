import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendTokenCookie } from '../utils/generateToken.js';

// POST /api/auth/register
export const register = async (req, res) => {
  // Pick only the allowed fields so nobody can register as
  // { "role": "admin" } or set isActive (mass assignment)
  const { name, email, password } = req.body;

  if (await User.exists({ email })) {
    throw new ApiError(409, 'Email is already registered');
  }

  // If two requests race past the check above, the unique index still
  // rejects the second one and errorHandler turns that into a 409
  const user = await User.create({ name, email, password });

  sendTokenCookie(res, user._id);
  res.status(201).json({ success: true, data: user });
};
