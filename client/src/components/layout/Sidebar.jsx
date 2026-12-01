import { NavLink } from 'react-router-dom';
import { useCategories } from '../../features/posts/hooks.js';

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-1.5 text-sm ${
    isActive
      ? 'bg-brand-50 font-medium text-brand-700'
      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
  }`;

/**
 * Side column for the post lists: the categories (popular tags come later).
 * Hides a section rather than showing an error: the page works without it.
 */
function Sidebar() {
  const { data: categories, isPending } = useCategories();

  return (
    <aside aria-label="Browse" className="space-y-8">
      <section className="rounded-xl bg-white p-5 ring-1 ring-gray-200">
        <h2 className="mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase">
          Categories
        </h2>
        {isPending ? (
          <ul className="space-y-2" aria-hidden="true">
            {[1, 2, 3, 4].map((i) => (
              <li key={i} className="h-6 animate-pulse rounded bg-gray-100" />
            ))}
          </ul>
        ) : categories?.length ? (
          <ul className="-mx-3 space-y-0.5">
            {categories.map((c) => (
              <li key={c._id}>
                <NavLink to={`/category/${c.slug}`} className={linkClass}>
                  {c.name}
                </NavLink>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">No categories yet.</p>
        )}
      </section>
    </aside>
  );
}

export default Sidebar;
