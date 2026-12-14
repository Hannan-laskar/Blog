import { api } from './axios.js';

/**
 * All categories ({ _id, name, slug, description }), sorted by name.
 * With { withCounts: true }, each also has postCount (published posts).
 */
export const getCategories = async (params) => {
  const res = await api.get('/categories', { params });
  return res.data.data;
};

// Admin only (403 for everyone else). A name another category already has
// (ignoring case and punctuation) is a 409 with a field error on name.

/** @param {{ name: string, description?: string }} data @returns the new category */
export const createCategory = async (data) => {
  const res = await api.post('/categories', data);
  return res.data.data;
};

/**
 * A new name gives a new slug, so old /category/<slug> links stop working.
 * @param {{ name?: string, description?: string }} data @returns the updated category
 */
export const updateCategory = async (id, data) => {
  const res = await api.patch(`/categories/${id}`, data);
  return res.data.data;
};

/**
 * Its posts are kept and moved to no category.
 * @returns {Promise<{ postsUncategorized: number }>}
 */
export const deleteCategory = async (id) => {
  const res = await api.delete(`/categories/${id}`);
  return res.data.data;
};
