import { useSearchParams } from 'react-router-dom';
import PostFeed from '../features/posts/PostFeed.jsx';
import Sidebar from '../components/layout/Sidebar.jsx';

const TABS = [
  { sort: 'latest', label: 'Latest' },
  { sort: 'popular', label: 'Popular' },
];

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  // In the URL, so a tab can be shared and Back returns to it. Latest is the
  // plain URL; anything unknown is treated as Latest.
  const sort = searchParams.get('sort') === 'popular' ? 'popular' : 'latest';

  // A new tab starts at page 1
  const selectTab = (s) => setSearchParams(s === 'popular' ? { sort: s } : {});

  return (
    <section>
      <header className="mb-6">
        <h1 className="text-3xl">{sort === 'popular' ? 'Popular posts' : 'Latest posts'}</h1>
        <p className="mt-2 text-gray-600">Stories, ideas and guides from our writers.</p>
      </header>

      <nav aria-label="Sort posts" className="mb-6 flex gap-1 border-b border-gray-200">
        {TABS.map((t) => {
          const active = t.sort === sort;
          return (
            <button
              key={t.sort}
              type="button"
              onClick={() => selectTab(t.sort)}
              aria-current={active ? 'page' : undefined}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${
                active
                  ? 'border-brand-600 text-brand-700'
                  : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </nav>

      {/* Sidebar beside the posts on large screens, below them on smaller ones */}
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <PostFeed
            // Latest is the API's default, so it's left out (same cache as before)
            filters={sort === 'popular' ? { sort } : {}}
            narrow
            emptyMessage="No posts have been published yet. Check back soon!"
          />
        </div>
        <Sidebar />
      </div>
    </section>
  );
}

export default HomePage;
