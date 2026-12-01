import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';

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
