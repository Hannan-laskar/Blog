import axios from 'axios';

// Shared axios instance for every API call.
// baseURL is /api in development; Vite proxies it to the Express server.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  // Send the httpOnly auth cookie with every request
  withCredentials: true,
});

/**
 * Turns an axios error into a message to show the user.
 * The API sends { success: false, message, errors? } for every error.
 */
export const getErrorMessage = (err) => {
  if (err.response?.data?.message) return err.response.data.message;
  if (err.request) return 'Cannot reach the server. Please try again.';
  return err.message || 'Something went wrong';
};

/**
 * Field errors from a 400 validation response, as { fieldName: message },
 * ready to pass to react-hook-form's setError.
 */
export const getFieldErrors = (err) =>
  Object.fromEntries((err.response?.data?.errors || []).map((e) => [e.field, e.message]));
