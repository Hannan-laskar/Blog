import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { getPagination, paginationInfo } from '../utils/pagination.js';
import { toPostResponse } from '../utils/postHelpers.js';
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

// GET /api/users/me/bookmarks?page=&limit= (protect)
// The user's saved posts, most recently saved first. Posts that were
// unpublished or deleted since are left out (and not counted).
export const getMyBookmarks = async (req, res) => {
  const pageInfo = getPagination(req.query);
  const { skip, limit } = pageInfo;

  // req.user was loaded fresh by protect; newest bookmark is last
  const savedIds = [...req.user.bookmarks].reverse();

  // Which of them can still be shown, keeping the saved order
  const visible = await Post.find({ _id: { $in: savedIds }, status: 'published' })
    .select('_id')
    .lean();
  const visibleSet = new Set(visible.map((p) => String(p._id)));
  const orderedIds = savedIds.filter((id) => visibleSet.has(String(id)));
  const pageIds = orderedIds.slice(skip, skip + limit);

  const posts = await Post.find({ _id: { $in: pageIds } })
    .select('-content -__v')
    .populate('author', 'name avatar')
    .populate('category', 'name slug')
    .lean();
  const byId = new Map(posts.map((p) => [String(p._id), p]));

  res.json({
    success: true,
    data: pageIds
      .map((id) => byId.get(String(id)))
      .filter(Boolean)
      .map((post) => toPostResponse(post)),
    pagination: paginationInfo(pageInfo, orderedIds.length),
  });
};
