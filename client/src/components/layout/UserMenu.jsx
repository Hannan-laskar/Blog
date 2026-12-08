import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { useDropdown } from '../../hooks/useDropdown.js';
import Avatar from '../ui/Avatar.jsx';

const itemClass =
  'block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900';

// Avatar + name button that opens a dropdown with account links and Logout
function UserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { open, toggle, close, containerRef, buttonRef, menuId } = useDropdown();

  const handleLogout = async () => {
    close();
    // Leave the page first: logging out on a protected page (the dashboard)
    // would otherwise let ProtectedRoute redirect to /login before we get here
    navigate('/', { replace: true });
    await logout();
    toast.success('Logged out');
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        className="flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-sm font-medium text-gray-700 hover:bg-gray-100"
      >
        <Avatar user={user} />
        <span className="hidden max-w-32 truncate sm:inline">{user.name}</span>
        <svg
          className="h-4 w-4 text-gray-400"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" />
        </svg>
      </button>

      {open && (
        <div
          id={menuId}
          className="absolute right-0 mt-2 w-56 overflow-hidden rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200"
        >
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="truncate text-sm font-medium text-gray-900">{user.name}</p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
          </div>
          {/* Clicking a link closes the menu */}
          <Link to="/dashboard" className={itemClass} onClick={close}>
            Dashboard
          </Link>
          <Link to="/bookmarks" className={itemClass} onClick={close}>
            Bookmarks
          </Link>
          <Link to="/settings" className={itemClass} onClick={close}>
            Settings
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className={`${itemClass} border-t border-gray-100`}
          >
            Log out
          </button>
        </div>
      )}
    </div>
  );
}

export default UserMenu;
