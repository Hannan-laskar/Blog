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

const isSlugClash = (err) => err?.code === 11000 && 'slug' in (err.keyPattern || {});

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
