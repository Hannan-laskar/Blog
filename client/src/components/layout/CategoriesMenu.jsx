import { NavLink, useMatch } from 'react-router-dom';
import { useCategories } from '../../features/posts/hooks.js';
import { useDropdown } from '../../hooks/useDropdown.js';

const itemClass = ({ isActive }) =>
  `block px-4 py-2 text-sm ${
    isActive
      ? 'bg-brand-50 font-medium text-brand-700'
      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
  }`;

// The menu's body: the categories, or why there are none to show
function CategoryItems({ onSelect }) {
  const { data: categories, isPending, isError, refetch } = useCategories();

  if (isPending) return <p className="px-4 py-2 text-sm text-gray-500">Loading…</p>;
  if (isError) {
    return (
      <p className="px-4 py-2 text-sm text-gray-500">
        Couldn&apos;t load categories.{' '}
        <button type="button" className="font-medium text-brand-600" onClick={() => refetch()}>
          Retry
        </button>
      </p>
    );
  }
  if (categories.length === 0) {
    return <p className="px-4 py-2 text-sm text-gray-500">No categories yet.</p>;
  }

  return (
    <ul>
      {categories.map((c) => (
        <li key={c._id}>
          <NavLink to={`/category/${c.slug}`} className={itemClass} onClick={onSelect}>
            {c.name}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

/** Navbar "Categories" button with a dropdown linking to each category page. */
function CategoriesMenu() {
  const { open, toggle, close, containerRef, buttonRef, menuId } = useDropdown();
  // Highlighted like the other nav links while on a category page
  const onCategoryPage = Boolean(useMatch('/category/:slug'));

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup="true"
        aria-controls={menuId}
        className={`flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
          onCategoryPage
            ? 'bg-brand-50 text-brand-700'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
        }`}
      >
        Categories
        <svg
          className={`h-4 w-4 text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`}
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
          className="absolute left-0 mt-2 max-h-80 w-56 overflow-y-auto rounded-lg bg-white py-1 shadow-lg ring-1 ring-gray-200"
        >
          <CategoryItems onSelect={close} />
        </div>
      )}
    </div>
  );
}

export default CategoriesMenu;
