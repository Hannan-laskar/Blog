import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { usePosts } from './hooks.js';
import PostList from './PostList.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';

// 9 fills three rows of the 3-column grid
const PAGE_SIZE = 9;

// ?page=3 -> 3. Missing or invalid (?page=abc, ?page=0) -> 1.
const readPage = (searchParams) => {
  const page = Number(searchParams.get('page'));
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

// The current query string with `page` set (page 1 is left out), keeping
// any other parameters such as ?q= on the search page
const withPage = (searchParams, page) => {
  const next = new URLSearchParams(searchParams);
  if (page > 1) next.set('page', String(page));
  else next.delete('page');
  return next;
};

/**
 * A paginated grid of published posts, with the page in the URL (?page=2).
 * Used by the home, category, tag, profile, search and bookmarks pages.
 *
 * @param {{ filters?: { category?: string, tag?: string, author?: string, search?: string },
 *   useFeed?: (params: object) => object,
 *   emptyMessage: string, notFound?: React.ReactNode, narrow?: boolean,
 *   highlight?: string[], summary?: (info: { total: number, loading: boolean }) => React.ReactNode
 * }} props
 *   `notFound` is shown instead when the API answers 404 (an unknown category).
 *   `narrow` is passed to PostList, for a feed beside a sidebar.
 *   `highlight`: words to mark in the titles.
 *   `summary`: shown above the list once there's a total, e.g. a result count.
 *   `useFeed`: the query hook that loads a page ({ posts, pagination }) from
 *   `{ ...filters, page, limit }`; published posts (usePosts) by default.
 *   Pass a hook defined at module level, and keep it the same for the
 *   lifetime of the component (it's called like any other hook).
 */
function PostFeed({
  filters = {},
  emptyMessage,
  notFound = null,
  narrow = false,
  highlight,
  summary,
  useFeed = usePosts,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams);

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useFeed({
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
  const goToPage = (p) => setSearchParams((prev) => withPage(prev, p));

  // Start each page of results at the top (also on Back / Forward)
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  // A page past the end (old link, posts deleted since): go to the last page.
  // replace, so Back doesn't return to the empty page.
  useEffect(() => {
    if (!isPlaceholderData && pastEnd) {
      setSearchParams((prev) => withPage(prev, totalPages), { replace: true });
    }
  }, [isPlaceholderData, pastEnd, totalPages, setSearchParams]);

  if (isError) {
    if (notFound && error.response?.status === 404) return notFound;
    return <ErrorState what="posts" error={error} onRetry={refetch} variant="box" />;
  }

  return (
    <>
      {summary && data && summary({ total: data.pagination.total, loading: isPlaceholderData })}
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
          highlight={highlight}
        />
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={goToPage} />
    </>
  );
}

export default PostFeed;
