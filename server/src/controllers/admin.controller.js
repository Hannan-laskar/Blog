import { Category } from '../models/Category.js';
import { Comment } from '../models/Comment.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';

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
