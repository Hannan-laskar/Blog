import { api } from './axios.js';

// Each function returns the useful part of the API response, or throws the
// axios error for the caller (usually React Query) to handle.

/**
 * @typedef {import('./posts.api.js').Pagination} Pagination
 * @typedef {{ comments: object[], pagination: Pagination }} CommentPage
 */

/**
 * One page of a post's top-level comments, newest first, each with its
 * author ({ _id, name, avatar }, or null for a deleted account) and its
 * `replies` (oldest first). pagination counts top-level comments.
 * @param {string} postId
 * @param {number} [page]
 * @param {number} [limit]
 * @returns {Promise<CommentPage>}
 */
export const getComments = async (postId, page = 1, limit) => {
  const res = await api.get(`/posts/${postId}/comments`, { params: { page, limit } });
  return { comments: res.data.data, pagination: res.data.pagination };
};

/**
 * Adds a comment, or a reply when `parentComment` (a top-level comment's id)
 * is given.
 * @returns {Promise<object>} the new comment
 */
export const addComment = async (postId, content, parentComment) => {
  const res = await api.post(`/posts/${postId}/comments`, {
    content,
    // A reply: the top-level comment it answers
    ...(parentComment && { parentComment }),
  });
  return res.data.data;
};

/** Only the comment's author may edit it. @returns {Promise<object>} the updated comment */
export const updateComment = async (id, content) => {
  const res = await api.patch(`/comments/${id}`, { content });
  return res.data.data;
};

/** The comment's author or an admin may delete it. */
export const deleteComment = async (id) => {
  await api.delete(`/comments/${id}`);
};
