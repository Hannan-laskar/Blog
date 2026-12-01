import { Category } from '../models/Category.js';
import { Post } from '../models/Post.js';
import { ApiError } from '../utils/ApiError.js';
import { calcReadingTime, generateUniqueSlug, makeExcerpt } from '../utils/postHelpers.js';

// The only fields a client may set. Everything else (author, slug, likes,
// views, ...) is set by the server.
const EDITABLE_FIELDS = ['title', 'content', 'excerpt', 'coverImage', 'category', 'tags', 'status'];

// What a post response shows about its author and category
const AUTHOR_FIELDS = 'name avatar';
const CATEGORY_FIELDS = 'name slug';

// Copy only the allowed fields that are present in the body
const pickEditable = (body) =>
  Object.fromEntries(EDITABLE_FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

// The validator checks the id's format; this checks that the category exists
const assertCategoryExists = async (categoryId) => {
  if (categoryId && !(await Category.exists({ _id: categoryId }))) {
    throw new ApiError(400, 'Validation failed', [
      { field: 'category', message: 'Category does not exist' },
    ]);
  }
};

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// A whole number from a query string value, or the fallback. Anything that
// isn't a plain string of digits (?page=abc, ?page[]=2, ?page=1.5) is ignored.
const toPositiveInt = (value, fallback) =>
  typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : fallback;

/** page >= 1 and limit 1-50 (default 10) from ?page=&limit= */
const getPagination = (query) => {
  const page = Math.max(1, toPositiveInt(query.page, 1));
  const limit = Math.min(MAX_LIMIT, Math.max(1, toPositiveInt(query.limit, DEFAULT_LIMIT)));
  return { page, limit, skip: (page - 1) * limit };
};

const isSlugClash = (err) => err?.code === 11000 && 'slug' in (err.keyPattern || {});

/**
 * Sends one page of posts matching `filter`, plus pagination info. Shared by
 * the post lists. `sortField` is newest first, with _id breaking ties so no
 * post appears on two pages or on none.
 */
const sendPostPage = async (req, res, filter, sortField) => {
  const { page, limit, skip } = getPagination(req.query);

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort({ [sortField]: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      // Lists only need the excerpt, not the full content
      .select('-content -__v')
      .populate('author', AUTHOR_FIELDS)
      .populate('category', CATEGORY_FIELDS)
      .lean(),
    Post.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: posts,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
};

// GET /api/posts?page=&limit=
export const getPosts = (req, res) =>
  sendPostPage(req, res, { status: 'published' }, 'publishedAt');

const STATUSES = ['draft', 'published'];

// GET /api/posts/me?status=&page=&limit= (protect)
// The logged-in user's posts, drafts included, most recently edited first
export const getMyPosts = (req, res) => {
  const { status } = req.query;
  if (status !== undefined && !STATUSES.includes(status)) {
    throw new ApiError(400, 'Validation failed', [
      { field: 'status', message: 'Status must be draft or published' },
    ]);
  }

  const filter = { author: req.user._id, ...(status && { status }) };
  return sendPostPage(req, res, filter, 'updatedAt');
};

// Whether `user` may see `post` even when it isn't published
const canSeeDraft = (post, user) =>
  // author is null if the account was deleted
  Boolean(user) && (user.role === 'admin' || Boolean(post.author?._id.equals(user._id)));

// GET /api/posts/:slug (optionalAuth)
export const getPostBySlug = async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug.toLowerCase() })
    .select('-__v')
    .populate('author', `${AUTHOR_FIELDS} bio`)
    .populate('category', CATEGORY_FIELDS)
    .lean();

  // A draft gets the same 404 as a missing post, so others can't tell it exists
  if (!post || (post.status !== 'published' && !canSeeDraft(post, req.user))) {
    throw new ApiError(404, 'Post not found');
  }

  res.json({ success: true, data: post });
};

// POST /api/posts
export const createPost = async (req, res) => {
  const data = pickEditable(req.body);
  await assertCategoryExists(data.category);

  data.author = req.user._id;
  // No excerpt given (or only spaces): make one from the content
  if (!data.excerpt) data.excerpt = makeExcerpt(data.content);
  data.readingTime = calcReadingTime(data.content);
  if (data.status === 'published') data.publishedAt = new Date();

  // generateUniqueSlug checks before saving, so two posts with the same title
  // created at the same moment can still clash on the unique index. Retry
  // with a fresh slug a couple of times before giving up.
  let post;
  for (let attempt = 1; ; attempt++) {
    data.slug = await generateUniqueSlug(data.title);
    try {
      post = await Post.create(data);
      break;
    } catch (err) {
      if (!isSlugClash(err) || attempt >= 3) throw err;
    }
  }

  await post.populate([
    { path: 'author', select: AUTHOR_FIELDS },
    { path: 'category', select: CATEGORY_FIELDS },
  ]);

  res.status(201).json({ success: true, data: post });
};
