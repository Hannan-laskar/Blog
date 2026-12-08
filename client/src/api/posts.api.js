import { api } from './axios.js';

// Each function returns the useful part of the API response, or throws the
// axios error for the caller (usually React Query) to handle.

/**
 * @typedef {{ page: number, limit: number, total: number, totalPages: number }} Pagination
 * @typedef {{ posts: object[], pagination: Pagination }} PostPage
 */

/**
 * One page of published posts, newest first.
 * @param {{ page?: number, limit?: number }} [params]
 * @returns {Promise<PostPage>}
 */
export const getPosts = async (params) => {
  const res = await api.get('/posts', { params });
  return { posts: res.data.data, pagination: res.data.pagination };
};

/** A single post. Drafts are only returned to their author or an admin. */
export const getPost = async (slug) => {
  const res = await api.get(`/posts/${encodeURIComponent(slug)}`);
  return res.data.data;
};

/**
 * One page of the logged-in user's posts, drafts included.
 * @param {{ status?: 'draft' | 'published', page?: number, limit?: number }} [params]
 * @returns {Promise<PostPage>}
 */
export const getMyPosts = async (params) => {
  const res = await api.get('/posts/me', { params });
  return { posts: res.data.data, pagination: res.data.pagination };
};

/** @returns {Promise<object>} the new post */
export const createPost = async (data) => {
  const res = await api.post('/posts', data);
  return res.data.data;
};

/** Changes only the fields in `data`. @returns {Promise<object>} the updated post */
export const updatePost = async (id, data) => {
  const res = await api.patch(`/posts/${id}`, data);
  return res.data.data;
};

export const deletePost = async (id) => {
  await api.delete(`/posts/${id}`);
};

/**
 * Likes the post, or takes the like back.
 * @returns {Promise<{ liked: boolean, likeCount: number }>}
 */
export const toggleLike = async (id) => {
  const res = await api.post(`/posts/${id}/like`);
  return res.data.data;
};

/**
 * Saves the post to the logged-in user's bookmarks, or removes it.
 * @returns {Promise<{ bookmarked: boolean }>}
 */
export const toggleBookmark = async (id) => {
  const res = await api.post(`/posts/${id}/bookmark`);
  return res.data.data;
};

/**
 * One page of the logged-in user's saved posts, most recently saved first.
 * @param {{ page?: number, limit?: number }} [params]
 * @returns {Promise<PostPage>}
 */
export const getMyBookmarks = async (params) => {
  const res = await api.get('/users/me/bookmarks', { params });
  return { posts: res.data.data, pagination: res.data.pagination };
};
