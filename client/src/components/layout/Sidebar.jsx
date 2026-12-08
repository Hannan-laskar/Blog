import { Link, NavLink } from 'react-router-dom';
import { useCategories, usePosts } from '../../features/posts/hooks.js';

const linkClass = ({ isActive }) =>
  `block rounded-md px-3 py-1.5 text-sm ${
    isActive
      ? 'bg-brand-50 font-medium text-brand-700'
      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
  }`;

// A titled box in the sidebar
function SidebarSection({ title, children }) {
  return (
    <section className="rounded-xl bg-white p-5 ring-1 ring-gray-200">
      <h2 className="mb-3 text-sm font-semibold tracking-wide text-gray-500 uppercase">{title}</h2>
      {children}
    </section>
  );
}

function SkeletonLines({ count, className = 'h-6' }) {
  return (
    <ul className="space-y-2" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className={`${className} animate-pulse rounded bg-gray-100`} />
      ))}
    </ul>
  );
}

function CategoriesWidget() {
  const { data: categories, isPending } = useCategories();

  return (
    <SidebarSection title="Categories">
      {isPending ? (
        <SkeletonLines count={4} />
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
    </SidebarSection>
  );
}

const POPULAR_COUNT = 5;

// The 5 most viewed posts. Left out if they can't be loaded or there are none.
function PopularPostsWidget() {
  const { data, isPending, isError } = usePosts({ sort: 'popular', limit: POPULAR_COUNT });

  if (isError || (!isPending && data.posts.length === 0)) return null;

  return (
    <SidebarSection title="Popular posts">
      {isPending ? (
        <SkeletonLines count={POPULAR_COUNT} className="h-10" />
      ) : (
        <ol className="space-y-3">
          {data.posts.map((post, i) => (
            <li key={post._id} className="flex gap-3">
              <span
                aria-hidden="true"
                className="w-5 shrink-0 text-lg font-bold text-gray-300 tabular-nums"
              >
                {i + 1}
              </span>
              <div className="min-w-0">
                <Link
                  to={`/posts/${post.slug}`}
                  className="line-clamp-2 text-sm leading-snug font-medium text-gray-900 hover:text-brand-600"
                >
                  {post.title}
                </Link>
                <p className="mt-0.5 text-xs text-gray-500">
                  {post.views.toLocaleString()} {post.views === 1 ? 'view' : 'views'}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </SidebarSection>
  );
}

/**
 * Side column for the post lists: popular posts and the categories.
 * A widget that fails to load is left out rather than showing an error:
 * the page works without it.
 */
function Sidebar() {
  return (
    <aside aria-label="Browse" className="space-y-8">
      <PopularPostsWidget />
      <CategoriesWidget />
    </aside>
  );
}

export default Sidebar;
