import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendTokenCookie, clearTokenCookie } from '../utils/generateToken.js';

// Same message for "no such email" and "wrong password", so the response
// doesn't reveal which emails are registered
const INVALID_LOGIN = 'Invalid email or password';

// A real bcrypt hash (cost 12) to compare against when the email isn't found,
// so that case takes as long as a wrong password and timing doesn't leak it
const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 12);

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

// POST /api/auth/login
export const login = async (req, res) => {
  const { email, password } = req.body;

  // password has select: false, so ask for it explicitly
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    await bcrypt.compare(password, DUMMY_HASH);
    throw new ApiError(401, INVALID_LOGIN);
  }

  if (!(await user.comparePassword(password))) {
    throw new ApiError(401, INVALID_LOGIN);
  }

  // Checked only after the password is correct, so a banned account's status
  // isn't revealed to someone guessing passwords
  if (!user.isActive) {
    throw new ApiError(403, 'Account disabled');
  }

  sendTokenCookie(res, user._id);
  res.json({ success: true, data: user });
};

// GET /api/auth/me (protected)
// The frontend calls this on page load to find out who is logged in
export const getMe = (req, res) => {
  res.json({ success: true, data: req.user });
};

// POST /api/auth/logout
// Not protected: an expired or invalid cookie should still be clearable
export const logout = (req, res) => {
  clearTokenCookie(res);
  res.json({ success: true, message: 'Logged out' });
};

// PATCH /api/auth/change-password (protect)
export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  // req.user was loaded without the password hash
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  // save(), not updateOne(), so the pre-save hook hashes it
  user.password = newPassword;
  await user.save();

  res.json({ success: true, message: 'Password changed' });
};
