import { api } from './axios.js';

// Admin-only endpoints (/api/admin). Each returns the useful part of the
// response, or throws the axios error (403 for non-admins).

/**
 * Site stats for the overview page:
 * { totals, postsPerMonth: [{ month: '2026-12', count }], topPosts, newestUsers }
 */
export const getStats = async () => {
  const res = await api.get('/admin/stats');
  return res.data.data;
};
