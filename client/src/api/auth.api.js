import { api } from './axios.js';

// Each function returns the `data` field of the API response (the user),
// or throws the axios error for the caller to handle.

/** @param {{ name: string, email: string, password: string }} body */
export const register = async (body) => {
  const res = await api.post('/auth/register', body);
  return res.data.data;
};

/** @param {{ email: string, password: string }} body */
export const login = async (body) => {
  const res = await api.post('/auth/login', body);
  return res.data.data;
};

export const logout = async () => {
  await api.post('/auth/logout');
};

/** The logged-in user. Throws a 401 error when nobody is logged in. */
export const getMe = async () => {
  const res = await api.get('/auth/me');
  return res.data.data;
};

/**
 * A wrong current password is a 401 (the user stays logged in).
 * @param {{ currentPassword: string, newPassword: string }} body
 */
export const changePassword = async (body) => {
  await api.patch('/auth/change-password', body);
};
