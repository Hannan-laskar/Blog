import { useContext } from 'react';
import { AuthContext } from '../context/authContext.js';

/**
 * The current auth state and actions:
 * { user, loading, login, register, logout, setUser }
 *
 * `user` is null when logged out. `loading` is true until the first
 * /auth/me check finishes.
 *
 * @example const { user, logout } = useAuth();
 */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return ctx;
}
