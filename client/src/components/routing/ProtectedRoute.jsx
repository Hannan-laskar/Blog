import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import PageSpinner from '../ui/PageSpinner.jsx';

/**
 * Only lets logged-in users through to the nested routes.
 * Logged-out users go to /login, which sends them back here afterwards.
 *
 * @example <Route element={<ProtectedRoute />}><Route path="/dashboard" ... /></Route>
 */
function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait for /auth/me, otherwise a logged-in user would be bounced to
  // /login on every page refresh
  if (loading) return <PageSpinner />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
