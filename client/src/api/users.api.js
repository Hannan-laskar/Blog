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
