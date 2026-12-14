import slugify from 'slugify';
import { Category } from '../models/Category.js';
import { Post } from '../models/Post.js';
import { ApiError } from '../utils/ApiError.js';

const PUBLIC_FIELDS = 'name slug description';

// GET /api/categories?withCounts=true
// All categories by name. withCounts adds postCount: how many published
// posts each has (one aggregation for all of them).
export const getCategories = async (req, res) => {
  // lean() returns plain objects: faster for read-only responses
  const categories = await Category.find().sort({ name: 1 }).select(PUBLIC_FIELDS).lean();

  if (req.query.withCounts !== 'true') {
    return res.json({ success: true, data: categories });
  }

  const counts = await Post.aggregate([
    { $match: { status: 'published', category: { $ne: null } } },
    { $group: { _id: '$category', count: { $sum: 1 } } },
  ]);
  const byId = new Map(counts.map((c) => [String(c._id), c.count]));

  res.json({
    success: true,
    data: categories.map((c) => ({ ...c, postCount: byId.get(String(c._id)) ?? 0 })),
  });
};

/**
 * 409 if another category already has this name. Compared by slug, the way
 * the unique index sees it, so "Technology", "technology" and
 * "TECHNOLOGY!" are all the same name. (Two requests at the same moment can
 * still both pass this check; the unique index then rejects the second,
 * which errorHandler also turns into a 409.)
 */
const assertNameFree = async (name, exceptId) => {
  const slug = slugify(name, { lower: true, strict: true });
  const taken = await Category.exists({ slug, ...(exceptId && { _id: { $ne: exceptId } }) });
  if (taken) {
    throw new ApiError(409, 'Validation failed', [
      { field: 'name', message: 'A category with this name already exists' },
    ]);
  }
};

const toResponse = (category) => ({
  _id: category._id,
  name: category.name,
  slug: category.slug,
  description: category.description,
});

// POST /api/categories (admin): { name, description? }
export const createCategory = async (req, res) => {
  const { name, description } = req.body;
  await assertNameFree(name);

  // create() runs the hook that makes the slug from the name
  const category = await Category.create({
    name,
    ...(description !== undefined && { description }),
  });
  res.status(201).json({ success: true, data: toResponse(category) });
};

// PATCH /api/categories/:id (admin): { name?, description? }
// A new name gives a new slug, so the old /category/<slug> link stops working.
export const updateCategory = async (req, res) => {
  // An invalid id is a CastError, which errorHandler turns into a 404
  const category = await Category.findById(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const { name, description } = req.body;
  if (name !== undefined) {
    await assertNameFree(name, category._id);
    category.name = name;
  }
  if (description !== undefined) category.description = description;
  await category.save();

  res.json({ success: true, data: toResponse(category) });
};

/**
 * DELETE /api/categories/:id (admin)
 *
 * Policy: the category goes, its posts stay. They're moved to "no category"
 * (category: null), which the app already shows and allows, and the
 * response says how many. They don't count as edited (updatedAt is kept).
 */
export const deleteCategory = async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new ApiError(404, 'Category not found');

  const { modifiedCount } = await Post.updateMany(
    { category: category._id },
    { $set: { category: null } },
    { timestamps: false }
  );

  res.json({
    success: true,
    message: 'Category deleted',
    data: { postsUncategorized: modifiedCount },
  });
};
