import { api } from './axios.js';

/** All categories ({ _id, name, slug, description }), sorted by name. */
export const getCategories = async () => {
  const res = await api.get('/categories');
  return res.data.data;
};
