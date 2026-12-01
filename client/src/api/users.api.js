import { api } from './axios.js';

// Each function returns the useful part of the API response, or throws the
// axios error for the caller (usually React Query) to handle.

/**
 * A user's public profile: { _id, name, avatar, bio, createdAt, postCount }.
 * 404 for a missing or banned user.
 */
export const getUserProfile = async (id) => {
  const res = await api.get(`/users/${encodeURIComponent(id)}`);
  return res.data.data;
};

/**
 * Updates the logged-in user's name, bio and/or avatar.
 * @param {{ name?: string, bio?: string, avatar?: string }} data
 * @returns {Promise<object>} the updated user (email included)
 */
export const updateMe = async (data) => {
  const res = await api.patch('/users/me', data);
  return res.data.data;
};
