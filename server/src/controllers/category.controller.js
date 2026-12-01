import { Category } from '../models/Category.js';

// GET /api/categories
export const getCategories = async (req, res) => {
  // lean() returns plain objects: faster for read-only responses
  const categories = await Category.find().sort({ name: 1 }).select('name slug description').lean();

  res.json({ success: true, data: categories });
};
