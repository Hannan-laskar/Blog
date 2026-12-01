import PostCard from './PostCard.jsx';
import PostCardSkeleton from './PostCardSkeleton.jsx';

const GRID = 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3';

/**
 * Posts in a responsive grid (1, 2 or 3 columns). Shows skeleton cards while
 * loading and a message when there are no posts.
 *
 * @param {{ posts?: object[], isLoading?: boolean, skeletonCount?: number,
 *   emptyMessage?: string }} props
 */
function PostList({
  posts = [],
  isLoading = false,
  skeletonCount = 6,
  emptyMessage = 'No posts yet.',
}) {
  if (isLoading) {
    return (
      <div className={GRID} role="status" aria-label="Loading posts">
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
    <div className={GRID}>
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  );
}

export default PostList;
