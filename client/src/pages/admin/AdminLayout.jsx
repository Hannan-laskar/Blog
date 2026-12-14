import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Spinner from '../../components/ui/Spinner.jsx';

const SECTIONS = [
  // `end` so Overview isn't marked active on every admin page
  { to: '/admin', label: 'Overview', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/posts', label: 'Posts' },
  { to: '/admin/comments', label: 'Comments' },
  { to: '/admin/categories', label: 'Categories' },
];

const linkClass = ({ isActive }) =>
  `block shrink-0 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap ${
    isActive ? 'bg-brand-50 text-brand-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
  }`;

/**
 * The admin panel's frame: a sidebar of sections (a scrolling row on small
 * screens) and the current section's page.
 */
function AdminLayout() {
  return (
    <div className="flex flex-col gap-6 md:flex-row md:gap-8">
      <aside className="md:w-52 md:shrink-0">
        <p className="mb-2 hidden px-3 text-xs font-semibold tracking-wide text-gray-500 uppercase md:block">
          Admin panel
        </p>
        <nav aria-label="Admin sections">
          <ul className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0">
            {SECTIONS.map((s) => (
              <li key={s.to}>
                <NavLink to={s.to} end={s.end} className={linkClass}>
                  {s.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        {/* Each admin page loads its code when first opened */}
        <Suspense
          fallback={
            <div className="flex justify-center py-16">
              <Spinner size="lg" label="Loading" />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </div>
    </div>
  );
}

export default AdminLayout;
