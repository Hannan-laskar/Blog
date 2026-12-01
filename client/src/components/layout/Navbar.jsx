import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import UserMenu from './UserMenu.jsx';
import CategoriesMenu from './CategoriesMenu.jsx';

// NavLink passes isActive, so the current page's link is highlighted
const navLinkClass = ({ isActive }) =>
  `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
  }`;

function Navbar() {
  const { user, loading } = useAuth();

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
      <nav className="container flex h-16 items-center justify-between" aria-label="Main">
        <Link to="/" className="text-xl font-bold text-gray-900 hover:text-brand-600">
          MERN<span className="text-brand-600">Blog</span>
        </Link>

        <div className="flex items-center gap-1">
          {/* `end` so Home isn't marked active on every page */}
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <CategoriesMenu />

          {/* Show nothing until /auth/me answers, so a logged-in user doesn't
              see "Log in" flash on page load */}
          {loading ? null : user ? (
            <>
              <NavLink to="/posts/new" className={navLinkClass}>
                Write
              </NavLink>
              <div className="ml-2">
                <UserMenu />
              </div>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Log in
              </NavLink>
              <Link
                to="/register"
                className="ml-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 hover:text-white"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
