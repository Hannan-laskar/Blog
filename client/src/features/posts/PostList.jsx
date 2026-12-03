import PostCard from './PostCard.jsx';
import PostCardSkeleton from './PostCardSkeleton.jsx';

// Three columns on large screens; with a sidebar beside the list, wait for
// extra-large screens so the cards don't get too narrow
const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';
const GRID_NARROW = 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3';

/**
 * Posts in a responsive grid (1, 2 or 3 columns). Shows skeleton cards while
 * loading and a message when there are no posts.
 *
 * @param {{ posts?: object[], isLoading?: boolean, skeletonCount?: number,
 *   emptyMessage?: string, narrow?: boolean, highlight?: string[] }} props
 *   `narrow`: the list shares the row with a sidebar
 *   `highlight`: words to mark in the titles (search results)
 */
function PostList({
  posts = [],
  isLoading = false,
  skeletonCount = 6,
  emptyMessage = 'No posts yet.',
  narrow = false,
  highlight,
}) {
  const grid = narrow ? GRID_NARROW : GRID;

  if (isLoading) {
    return (
      <div className={grid} role="status" aria-label="Loading posts">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center text-gray-500">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className={grid}>
      {posts.map((post) => (
        <PostCard key={post._id} post={post} highlight={highlight} />
      ))}
    </div>
  );
}

export default PostList;
