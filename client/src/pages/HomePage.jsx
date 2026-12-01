import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePosts } from '../features/posts/hooks.js';
import PostList from '../features/posts/PostList.jsx';
import Pagination from '../components/ui/Pagination.jsx';
import Button from '../components/ui/Button.jsx';
import { getErrorMessage } from '../api/axios.js';

// 9 fills three rows of the 3-column grid
const PAGE_SIZE = 9;

// ?page=3 -> 3. Missing or invalid (?page=abc, ?page=0) -> 1.
const readPage = (searchParams) => {
  const page = Number(searchParams.get('page'));
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = usePosts({
    page,
    limit: PAGE_SIZE,
  });
  const totalPages = data?.pagination.totalPages ?? 0;
  const pastEnd = totalPages > 0 && page > totalPages;
  // Skeletons, not "No posts", while there's nothing real to show yet: the
  // first load, a page past the end about to redirect, or an empty page
  // kept on screen while the next one loads
  const showSkeletons = isPending || pastEnd || (isPlaceholderData && data.posts.length === 0);

  // The page lives in the URL, so each page is a history entry: Back returns
  // to the previous page of results. Page 1 is the plain URL.
  const goToPage = (p) => setSearchParams(p > 1 ? { page: String(p) } : {});

  // Start each page of results at the top (also on Back / Forward)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  // A page past the end (old link, posts deleted since): go to the last page.
  // replace, so Back doesn't return to the empty page.
  useEffect(() => {
    if (!isPlaceholderData && pastEnd) {
      setSearchParams({ page: String(totalPages) }, { replace: true });
    }
  }, [isPlaceholderData, pastEnd, totalPages, setSearchParams]);

  return (
    <section>
      <header className="mb-8">
        <h1 className="text-3xl">Latest posts</h1>
        <p className="mt-2 text-gray-600">Stories, ideas and guides from our writers.</p>
      </header>

      {isError ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-red-800">Couldn&apos;t load posts: {getErrorMessage(error)}</p>
          <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          {/* While the next page loads, the current one stays visible but faded */}
          <div
            className={isPlaceholderData ? 'opacity-60 transition-opacity' : undefined}
            aria-busy={isPlaceholderData || undefined}
          >
            <PostList
              posts={data?.posts}
              isLoading={showSkeletons}
              skeletonCount={PAGE_SIZE}
              emptyMessage="No posts have been published yet. Check back soon!"
            />
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
        </>
      )}
    </section>
  );
}

export default HomePage;
