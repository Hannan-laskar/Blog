import { Category } from '../models/Category.js';
import { Comment } from '../models/Comment.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegExp } from '../utils/escapeRegExp.js';
import { getPagination, paginationInfo } from '../utils/pagination.js';
import { ROLES } from '../validators/user.validators.js';

const MONTHS = 6;
const TOP_COUNT = 5;

// "2026-12" for a date, in UTC (the same way $dateToString groups)
const monthKey = (date) => date.toISOString().slice(0, 7);

/**
 * The first day (UTC) of the month `monthsAgo` months before `now`, and the
 * month keys from then to now, oldest first:
 * lastMonths(3, Dec 14 2026) -> { start: Oct 1 2026, keys: ['2026-10', '2026-11', '2026-12'] }
 */
const lastMonths = (count, now = new Date()) => {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1), 1));
  const keys = Array.from({ length: count }, (_, i) =>
    monthKey(new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + i, 1)))
  );
  return { start, keys };
};

// GET /api/admin/stats (admin)
// Totals, posts published per month (last 6 months), the most viewed posts
// and the newest users, for the admin dashboard.
export const getStats = async (req, res) => {
  const { start, keys } = lastMonths(MONTHS);

  const [users, published, drafts, comments, categories, perMonth, topPosts, newestUsers] =
    await Promise.all([
      User.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
      Comment.countDocuments(),
      Category.countDocuments(),

      Post.aggregate([
        { $match: { status: 'published', publishedAt: { $gte: start } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$publishedAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      Post.find({ status: 'published' })
        .sort({ views: -1, publishedAt: -1, _id: -1 })
        .limit(TOP_COUNT)
        .select('title slug views commentCount publishedAt author likes')
        .populate('author', 'name')
        .lean(),

      User.find()
        .sort({ createdAt: -1, _id: -1 })
        .limit(TOP_COUNT)
        .select('name email avatar role isActive createdAt')
        .lean(),
    ]);

  // Every month in the range, with 0 for months without posts, so a chart
  // has no gaps
  const counts = new Map(perMonth.map((m) => [m._id, m.count]));
  const postsPerMonth = keys.map((month) => ({ month, count: counts.get(month) ?? 0 }));

  res.json({
    success: true,
    data: {
      totals: {
        users,
        posts: published + drafts,
        publishedPosts: published,
        draftPosts: drafts,
        comments,
        categories,
      },
      postsPerMonth,
      // likeCount, not who liked it
      topPosts: topPosts.map(({ likes, ...post }) => ({ ...post, likeCount: likes.length })),
      newestUsers,
    },
  });
};

// What the admin users list shows about each user
const ADMIN_USER_FIELDS = 'name email avatar role isActive createdAt';
const MAX_SEARCH_LENGTH = 100;

// A single ?name= value, trimmed; undefined when missing or empty, 400 when
// given twice (an array)
const readQuery = (query, name) => {
  const value = query[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new ApiError(400, 'Validation failed', [
      { field: name, message: `Give ${name} only once` },
    ]);
  }
  return value.trim() || undefined;
};

// GET /api/admin/users?search=&role=&status=&page=&limit= (admin)
// Every user, newest first, with how many posts each has written
export const getUsers = async (req, res) => {
  const search = readQuery(req.query, 'search');
  const role = readQuery(req.query, 'role');
  const status = readQuery(req.query, 'status');

  const filter = {};
  if (search) {
    if (search.length > MAX_SEARCH_LENGTH) {
      throw new ApiError(400, 'Validation failed', [
        { field: 'search', message: `Search must be at most ${MAX_SEARCH_LENGTH} characters` },
      ]);
    }
    // Part of the name or email, any case. Escaped, so the user's text is
    // matched literally (a search for "a.b" doesn't match "axb")
    const pattern = new RegExp(escapeRegExp(search), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }
  if (role) {
    if (!ROLES.includes(role)) {
      throw new ApiError(400, 'Validation failed', [
        { field: 'role', message: `Role must be one of: ${ROLES.join(', ')}` },
      ]);
    }
    filter.role = role;
  }
  if (status) {
    if (!['active', 'banned'].includes(status)) {
      throw new ApiError(400, 'Validation failed', [
        { field: 'status', message: 'Status must be active or banned' },
      ]);
    }
    filter.isActive = status === 'active';
  }

  const pageInfo = getPagination(req.query);
  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(pageInfo.skip)
      .limit(pageInfo.limit)
      .select(ADMIN_USER_FIELDS)
      .lean(),
    User.countDocuments(filter),
  ]);

  // Post counts for this page's users, in one query
  const counts = await Post.aggregate([
    { $match: { author: { $in: users.map((u) => u._id) } } },
    { $group: { _id: '$author', count: { $sum: 1 } } },
  ]);
  const postCounts = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    data: users.map((u) => ({ ...u, postCount: postCounts.get(String(u._id)) ?? 0 })),
    pagination: paginationInfo(pageInfo, total),
  });
};

/**
 * Loads the user in req.params.id for an admin action: 404 if missing, and
 * 400 if it's the admin themselves (no demoting, banning or deleting
 * yourself, so there's always someone who can undo a mistake).
 */
const findOtherUser = async (req, action) => {
  // An invalid id is a CastError, which errorHandler turns into a 404
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  if (user._id.equals(req.user._id)) {
    throw new ApiError(400, `You can't ${action} yourself`);
  }
  return user;
};

// The fields sent back after changing a user
const adminView = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  avatar: user.avatar,
  role: user.role,
  isActive: user.isActive,
  createdAt: user.createdAt,
});

// PATCH /api/admin/users/:id/role (admin): { role }
export const updateUserRole = async (req, res) => {
  const user = await findOtherUser(req, 'change the role of');
  user.role = req.body.role;
  await user.save();
  res.json({ success: true, data: adminView(user) });
};

// PATCH /api/admin/users/:id/status (admin): { isActive }
// Banning takes effect on the user's next request: the auth middleware loads
// the user fresh each time and refuses inactive accounts.
export const updateUserStatus = async (req, res) => {
  const user = await findOtherUser(req, req.body.isActive ? 'unban' : 'ban');
  user.isActive = req.body.isActive;
  await user.save();
  res.json({ success: true, data: adminView(user) });
};

/**
 * DELETE /api/admin/users/:id (admin)
 *
 * Policy: the account goes, but what the person wrote for others stays.
 * - Published posts and all their comments stay, with no author: they show
 *   as by "Deleted user", so conversations and replies keep making sense.
 * - Drafts are deleted (nobody but admins could ever reach them again),
 *   with any comments on them.
 * - Their likes are removed, so like counts stay right. Their bookmarks go
 *   with the account.
 */
export const deleteUser = async (req, res) => {
  const user = await findOtherUser(req, 'delete');
  const id = user._id;

  // The account first: if a later step fails, the content already shows as
  // by "Deleted user" (populating a missing author gives null)
  await user.deleteOne();

  // In order: drafts (and comments on them) are gone before the rest is
  // anonymized, so the counts below describe what was kept
  const drafts = await Post.find({ author: id, status: 'draft' }).select('_id').lean();
  const draftIds = drafts.map((d) => d._id);
  await Comment.deleteMany({ post: { $in: draftIds } });
  const deletedDrafts = await Post.deleteMany({ _id: { $in: draftIds } });

  const [keptPosts, keptComments] = await Promise.all([
    Post.updateMany({ author: id, status: 'published' }, { $set: { author: null } }),
    Comment.updateMany({ author: id }, { $set: { author: null } }),
    Post.updateMany({ likes: id }, { $pull: { likes: id } }),
  ]);

  res.json({
    success: true,
    message: 'User deleted',
    data: {
      deletedDrafts: deletedDrafts.deletedCount,
      postsKept: keptPosts.modifiedCount,
      commentsKept: keptComments.modifiedCount,
    },
  });
};
