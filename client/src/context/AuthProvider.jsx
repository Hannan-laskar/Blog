import { useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { AuthContext } from './authContext.js';
import * as authApi from '../api/auth.api.js';

/**
 * Knows who is logged in and shares it with the whole app.
 *
 * On startup it asks the API (GET /auth/me) whether the auth cookie belongs to
 * someone. Until that answer arrives `loading` is true, so protected pages can
 * wait instead of redirecting a logged-in user to /login on refresh.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Ignore the answer if the component unmounted first (React StrictMode
    // mounts effects twice in development)
    let cancelled = false;

    authApi
      .getMe()
      .then((me) => !cancelled && setUser(me))
      // 401 just means nobody is logged in; a network error is treated the same
      .catch(() => !cancelled && setUser(null))
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  // Each action calls the API and updates `user`. Errors are re-thrown so
  // forms can show them.
  // A different user is now logged in: drop cached data (my posts, drafts)
  // that belonged to whoever was logged in before
  const switchUser = useCallback(
    (me) => {
      queryClient.clear();
      setUser(me);
    },
    [queryClient]
  );

  const login = useCallback(
    async (credentials) => {
      const me = await authApi.login(credentials);
      switchUser(me);
      return me;
    },
    [switchUser]
  );

  const register = useCallback(
    async (details) => {
      const me = await authApi.register(details);
      switchUser(me);
      return me;
    },
    [switchUser]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      // Log out locally even if the request failed
      switchUser(null);
    }
  }, [switchUser]);

  // Only create a new value object when something changed, so components
  // using useAuth() don't re-render needlessly
  const value = useMemo(
    () => ({ user, loading, login, register, logout, setUser }),
    [user, loading, login, register, logout]
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}
