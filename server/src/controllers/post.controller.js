import { Category } from '../models/Category.js';
import { Comment } from '../models/Comment.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { postViews } from '../utils/viewTracker.js';
import { checkOwnership, isOwner } from '../utils/ownership.js';
import { getPagination, paginationInfo } from '../utils/pagination.js';
import {
  calcReadingTime,
  canSeeDraft,
  generateUniqueSlug,
  makeExcerpt,
  toPostResponse,
} from '../utils/postHelpers.js';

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

const isSlugClash = (err) => err?.code === 11000 && 'slug' in (err.keyPattern || {});

/**
 * Sends one page of posts matching `filter`, plus pagination info. Shared by
 * the post lists. `sort` should end with _id, so ties are broken the same way
 * every time and no post appears on two pages or on none.
 */
const sendPostPage = async (req, res, filter, sort) => {
  const pageInfo = getPagination(req.query);
  const { limit, skip } = pageInfo;

  const [posts, total] = await Promise.all([
    Post.find(filter)
      .sort(sort)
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
    // likeCount, not who liked each post
    data: posts.map((post) => toPostResponse(post)),
    pagination: paginationInfo(pageInfo, total),
  });
};

const OBJECT_ID = /^[a-f\d]{24}$/i;

/**
 * A filter value from the query string: trimmed, or undefined when missing
 * or empty. A repeated parameter (?tag=a&tag=b) arrives as an array, which
 * isn't supported: 400.
 */
const readFilter = (query, name) => {
  const value = query[name];
  if (value === undefined) return undefined;
  if (typeof value !== 'string') {
    throw new ApiError(400, 'Validation failed', [
      { field: name, message: `Give ${name} only once` },
    ]);
  }
  return value.trim() || undefined;
};

const MAX_SEARCH_LENGTH = 100;

// ?sort= values. Each ends with _id, so the order is always the same.
const SORTS = {
  latest: { publishedAt: -1, _id: -1 },
  // Most viewed first; equally viewed posts newest first
  popular: { views: -1, publishedAt: -1, _id: -1 },
};

// GET /api/posts?search=<text>&category=<slug>&tag=<tag>&author=<id>&sort=&page=&limit=
// Published posts, newest first (?sort=latest, the default) or most viewed
// first (?sort=popular); with ?search, best matches first unless a sort is
// given. The filters can be combined.
export const getPosts = async (req, res) => {
  const sort = readFilter(req.query, 'sort');
  if (sort !== undefined && !Object.hasOwn(SORTS, sort)) {
    throw new ApiError(400, 'Validation failed', [
      { field: 'sort', message: `Sort must be one of: ${Object.keys(SORTS).join(', ')}` },
    ]);
  }
  const search = readFilter(req.query, 'search');
  const category = readFilter(req.query, 'category');
  // Tags are stored lowercase; allow ?tag=%23React as well as ?tag=react
  const tag = readFilter(req.query, 'tag')?.replace(/^#/, '').toLowerCase();
  const author = readFilter(req.query, 'author');

  const filter = { status: 'published' };

  if (category) {
    const found = await Category.findOne({ slug: category.toLowerCase() }).select('_id').lean();
    if (!found) throw new ApiError(404, 'Category not found');
    filter.category = found._id;
  }

  // Matches posts whose tags array contains it
  if (tag) filter.tags = tag;

  if (author) {
    if (!OBJECT_ID.test(author)) {
      throw new ApiError(400, 'Validation failed', [
        { field: 'author', message: 'Author must be a valid user id' },
      ]);
    }
    filter.author = author;
  }

  if (search) {
    if (search.length > MAX_SEARCH_LENGTH) {
      throw new ApiError(400, 'Validation failed', [
        { field: 'search', message: `Search must be at most ${MAX_SEARCH_LENGTH} characters` },
      ]);
    }
    // Uses the text index on title, tags and content (Post.js). MongoDB
    // ignores case and common words, matches word stems, and supports
    // "exact phrases" and -excluded words.
    filter.$text = { $search: search };
    // Most relevant first (equally relevant posts newest first), unless the
    // client asked for a sort
    if (!sort) {
      return sendPostPage(req, res, filter, {
        score: { $meta: 'textScore' },
        publishedAt: -1,
        _id: -1,
      });
    }
  }

  return sendPostPage(req, res, filter, SORTS[sort ?? 'latest']);
};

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
  return sendPostPage(req, res, filter, { updatedAt: -1, _id: -1 });
};

/**
 * Whether opening `post` now is a new view: published posts only, never the
 * author reading their own post, and once per viewer (the user, or for
 * guests their IP address) per post every 30 minutes, so reloads and
 * refetches of the page don't count again.
 */
const shouldCountView = (post, req) => {
  if (post.status !== 'published') return false;
  if (req.user && isOwner(post, req.user)) return false;
  const viewer = req.user ? `user:${req.user._id}` : `ip:${req.ip}`;
  return postViews.shouldCount(String(post._id), viewer);
};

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

  if (shouldCountView(post, req)) {
    // timestamps: false: a view isn't an edit (updatedAt stays put)
    await Post.updateOne({ _id: post._id }, { $inc: { views: 1 } }, { timestamps: false });
    // Send the count including this view
    post.views += 1;
  }

  // isLiked: whether the logged-in user (if any) likes it
  res.json({ success: true, data: toPostResponse(post, req.user ?? null) });
};

/**
 * Saves the post, giving it a fresh unique slug first when `newSlug` is true.
 * generateUniqueSlug checks before saving, so two posts with the same title
 * saved at the same moment can still clash on the unique index: retry with a
 * new slug a couple of times before giving up.
 */
const saveWithSlug = async (post, newSlug) => {
  for (let attempt = 1; ; attempt++) {
    if (newSlug) post.slug = await generateUniqueSlug(post.title, post._id);
    try {
      return await post.save();
    } catch (err) {
      if (!newSlug || !isSlugClash(err) || attempt >= 3) throw err;
    }
  }
};

// Author and category as shown in a single-post response
const populatePost = (post) =>
  post.populate([
    { path: 'author', select: AUTHOR_FIELDS },
    { path: 'category', select: CATEGORY_FIELDS },
  ]);

// POST /api/posts
export const createPost = async (req, res) => {
  const data = pickEditable(req.body);
  await assertCategoryExists(data.category);

  const post = new Post({ ...data, author: req.user._id });
  // No excerpt given (or only spaces): make one from the content
  if (!post.excerpt) post.excerpt = makeExcerpt(post.content);
  post.readingTime = calcReadingTime(post.content);
  if (post.status === 'published') post.publishedAt = new Date();

  await saveWithSlug(post, true);
  await populatePost(post);

  res.status(201).json({ success: true, data: toPostResponse(post, req.user) });
};

/**
 * Loads the post in req.params.id for a change by the logged-in user: 404 if
 * it doesn't exist, 403 unless the user is its author or an admin.
 */
const findPostToChange = async (req, action) => {
  // An invalid id is a CastError, which errorHandler turns into a 404
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');

  checkOwnership(post, req.user, { action, resource: 'posts' });
  return post;
};

// PATCH /api/posts/:id (protect)
export const updatePost = async (req, res) => {
  const post = await findPostToChange(req, 'edit');

  const data = pickEditable(req.body);
  if (data.category !== undefined) await assertCategoryExists(data.category);

  const titleChanged = data.title !== undefined && data.title !== post.title;
  const contentChanged = data.content !== undefined && data.content !== post.content;
  // An excerpt equal to the one generated from the old content was never
  // written by hand, so it should follow the content
  const excerptWasGenerated = post.excerpt === makeExcerpt(post.content);

  post.set(data);

  if (contentChanged) post.readingTime = calcReadingTime(post.content);
  // Regenerate when cleared (""), or when the content changed and the
  // excerpt wasn't written by hand (and isn't being set now)
  if (
    data.excerpt === '' ||
    (contentChanged && data.excerpt === undefined && excerptWasGenerated)
  ) {
    post.excerpt = makeExcerpt(post.content);
  }
  // Only the first publish counts: unpublishing and republishing keeps the
  // original date
  if (post.status === 'published' && !post.publishedAt) post.publishedAt = new Date();

  // A new title means a new slug (and URL); the old slug stops working
  await saveWithSlug(post, titleChanged);
  await populatePost(post);

  res.json({ success: true, data: toPostResponse(post, req.user) });
};

// DELETE /api/posts/:id (protect)
export const deletePost = async (req, res) => {
  const post = await findPostToChange(req, 'delete');

  // Post first: if deleting the comments then fails, they are left
  // unreachable (their post is gone) rather than the post losing its comments
  await post.deleteOne();
  await Promise.all([
    Comment.deleteMany({ post: post._id }),
    // Only the users who saved it (indexed), not every user
    User.updateMany(
      { bookmarks: post._id },
      { $pull: { bookmarks: post._id } },
      { timestamps: false }
    ),
  ]);

  res.json({ success: true, message: 'Post deleted' });
};

// POST /api/posts/:id/like (protect)
// Likes the post, or takes the like back if the user already liked it.
export const toggleLike = async (req, res) => {
  const userId = req.user._id;

  // One atomic update decides and applies the toggle inside MongoDB: if the
  // user is in `likes`, filter them out ($pull), otherwise append them
  // ($addToSet). A separate "is it liked?" read followed by an update could
  // see a stale answer when the same user clicks twice quickly; this can't,
  // and a user is never in `likes` twice.
  const isLiked = { $in: [userId, '$likes'] };
  const post = await Post.findOneAndUpdate(
    // Only published posts can be liked; a draft gets the same 404 as a
    // missing post. An invalid id is a CastError: also a 404.
    { _id: req.params.id, status: 'published' },
    [
      {
        $set: {
          likes: {
            $cond: [
              isLiked,
              { $filter: { input: '$likes', cond: { $ne: ['$$this', userId] } } },
              { $concatArrays: ['$likes', [userId]] },
            ],
          },
        },
      },
    ],
    // updatePipeline: Mongoose only runs an update pipeline when asked to.
    // timestamps: false: a like isn't an edit, so updatedAt stays put
    { new: true, projection: { likes: 1 }, updatePipeline: true, timestamps: false }
  ).lean();
  if (!post) throw new ApiError(404, 'Post not found');

  const liked = post.likes.some((id) => id.equals(userId));
  res.json({ success: true, data: { liked, likeCount: post.likes.length } });
};

// POST /api/posts/:id/bookmark (protect)
// Saves the post to the user's bookmarks, or removes it if already saved.
export const toggleBookmark = async (req, res) => {
  // Only published posts can be saved; a draft gets the same 404 as a
  // missing post. An invalid id is a CastError: also a 404.
  const post = await Post.exists({ _id: req.params.id, status: 'published' });
  if (!post) throw new ApiError(404, 'Post not found');

  // One atomic update, as for likes: remove the post if it's there,
  // otherwise add it at the end (newest), so quick repeated clicks can't
  // race and a post is never saved twice
  const user = await User.findOneAndUpdate(
    { _id: req.user._id },
    [
      {
        $set: {
          bookmarks: {
            $cond: [
              { $in: [post._id, '$bookmarks'] },
              { $filter: { input: '$bookmarks', cond: { $ne: ['$$this', post._id] } } },
              { $concatArrays: ['$bookmarks', [post._id]] },
            ],
          },
        },
      },
    ],
    // timestamps: false: saving a post isn't an edit of the user's profile
    { new: true, projection: { bookmarks: 1 }, updatePipeline: true, timestamps: false }
  ).lean();

  const bookmarked = user.bookmarks.some((id) => id.equals(post._id));
  res.json({ success: true, data: { bookmarked } });
};
