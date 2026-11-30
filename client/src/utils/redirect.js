/**
 * Where to send a user after they log in or sign up.
 *
 * ProtectedRoute sends logged-out users to /login with state.from = the page
 * they tried to open (a location object, or a string). Only same-site paths
 * are allowed, so a crafted link can't redirect to another website:
 * "//evil.com" and "https://evil.com" both fall back to "/".
 *
 * Used by LoginForm, RegisterForm and GuestRoute so they always agree.
 */
export function getRedirectPath(state) {
  const from = state?.from;
  const path =
    typeof from === 'string'
      ? from
      : from && `${from.pathname}${from.search || ''}${from.hash || ''}`;
  return path && path.startsWith('/') && !path.startsWith('//') ? path : '/';
}
