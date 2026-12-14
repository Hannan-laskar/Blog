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

/**
 * One page of users, newest first, each with postCount.
 * @param {{ search?: string, role?: string, status?: 'active' | 'banned', page?: number, limit?: number }} [params]
 */
export const getUsers = async (params) => {
  const res = await api.get('/admin/users', { params });
  return { users: res.data.data, pagination: res.data.pagination };
};

/** @param {'user' | 'author' | 'admin'} role @returns the updated user */
export const updateUserRole = async (id, role) => {
  const res = await api.patch(`/admin/users/${id}/role`, { role });
  return res.data.data;
};

/** isActive false bans, true unbans. @returns the updated user */
export const updateUserStatus = async (id, isActive) => {
  const res = await api.patch(`/admin/users/${id}/status`, { isActive });
  return res.data.data;
};

/**
 * Deletes the account. Their published posts and comments stay (as by
 * "Deleted user"); their drafts are deleted.
 * @returns {Promise<{ deletedDrafts: number, postsKept: number, commentsKept: number }>}
 */
export const deleteUser = async (id) => {
  const res = await api.delete(`/admin/users/${id}`);
  return res.data.data;
};

/**
 * One page of every post (drafts included), most recently changed first.
 * Delete with deletePost from posts.api.js (admins may delete any post).
 * @param {{ status?: 'draft' | 'published', search?: string, page?: number, limit?: number }} [params]
 */
export const getAdminPosts = async (params) => {
  const res = await api.get('/admin/posts', { params });
  return { posts: res.data.data, pagination: res.data.pagination };
};

/**
 * One page of the newest comments, replies included, each with its author
 * and post ({ title, slug, status }, or null). Delete with deleteComment from
 * comments.api.js.
 * @param {{ search?: string, page?: number, limit?: number }} [params]
 */
export const getAdminComments = async (params) => {
  const res = await api.get('/admin/comments', { params });
  return { comments: res.data.data, pagination: res.data.pagination };
};
