import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { getRedirectPath } from '../../utils/redirect.js';
import PageSpinner from '../ui/PageSpinner.jsx';

/**
 * For pages only logged-out users need (/login, /register).
 * Logged-in users are sent on to where they were going, or home.
 */
function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageSpinner />;

  if (user) {
    // Same destination LoginForm uses, so the two never disagree right
    // after a successful login
    return <Navigate to={getRedirectPath(location.state)} replace />;
  }

  return <Outlet />;
}

export default GuestRoute;
