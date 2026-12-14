import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import PageSpinner from '../ui/PageSpinner.jsx';
import PageMessage from '../ui/PageMessage.jsx';

/**
 * Only lets admins through to the nested routes. Logged-out users go to
 * /login (and come back afterwards); other users see a 403 message.
 *
 * The API checks the role on every admin request as well: this only decides
 * what the browser shows.
 *
 * @example <Route element={<AdminRoute />}><Route path="/admin" ... /></Route>
 */
function AdminRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait for /auth/me, or an admin would see the 403 on every page refresh
  if (loading) return <PageSpinner />;

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user.role !== 'admin') {
    return (
      <PageMessage title="403 · Admins only">
        You need an admin account to open the admin panel.
      </PageMessage>
    );
  }

  return <Outlet />;
}

export default AdminRoute;
