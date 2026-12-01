import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePosts } from './hooks.js';
import PostList from './PostList.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Button from '../../components/ui/Button.jsx';
import { getErrorMessage } from '../../api/axios.js';

// 9 fills three rows of the 3-column grid
const PAGE_SIZE = 9;

// ?page=3 -> 3. Missing or invalid (?page=abc, ?page=0) -> 1.
const readPage = (searchParams) => {
  const page = Number(searchParams.get('page'));
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

/**
 * A paginated grid of published posts, with the page in the URL (?page=2).
 * Used by the home, category and tag pages.
 *
 * @param {{ filters?: { category?: string, tag?: string, author?: string },
 *   emptyMessage: string, notFound?: React.ReactNode, narrow?: boolean }} props
 *   `notFound` is shown instead when the API answers 404 (an unknown category).
 *   `narrow` is passed to PostList, for a feed beside a sidebar.
 */
function PostFeed({ filters = {}, emptyMessage, notFound = null, narrow = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = usePosts({
    ...filters,
    page,
    limit: PAGE_SIZE,
  });
  const totalPages = data?.pagination.totalPages ?? 0;
  const pastEnd = totalPages > 0 && page > totalPages;
  // Skeletons, not the empty message, while there's nothing real to show
  // yet: the first load, a page past the end about to redirect, or an empty
  // page kept on screen while the next one loads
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

  if (isError) {
    if (notFound && error.response?.status === 404) return notFound;
    return (
      <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-red-800">Couldn&apos;t load posts: {getErrorMessage(error)}</p>
        <Button variant="secondary" className="mt-4" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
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
          emptyMessage={emptyMessage}
          narrow={narrow}
        />
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
    </>
  );
}

export default PostFeed;
