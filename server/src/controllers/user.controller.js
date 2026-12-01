import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { PROFILE_FIELDS } from '../validators/user.validators.js';

// What anyone may see about a user. Never the email, role or ban status.
const PUBLIC_FIELDS = 'name avatar bio createdAt';

// GET /api/users/:id
// A public profile, with the number of posts they've published
export const getUserProfile = async (req, res) => {
  // An invalid id is a CastError, which errorHandler turns into a 404.
  // A banned user gets the same 404 as a missing one.
  const user = await User.findOne({ _id: req.params.id, isActive: true })
    .select(PUBLIC_FIELDS)
    .lean();
  if (!user) throw new ApiError(404, 'User not found');

  const postCount = await Post.countDocuments({ author: user._id, status: 'published' });

  res.json({ success: true, data: { ...user, postCount } });
};

// PATCH /api/users/me (protect)
// Only name, bio and avatar; anything else in the body is ignored
export const updateMe = async (req, res) => {
  const user = req.user;
  for (const field of PROFILE_FIELDS) {
    if (req.body[field] !== undefined) user[field] = req.body[field];
  }
  // save() runs the schema validators as well
  await user.save();

  // The user's own data, email included (toJSON drops the password)
  res.json({ success: true, data: user });
};
