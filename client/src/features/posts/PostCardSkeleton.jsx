/** Grey placeholder with the same shape as a PostCard, shown while loading. */
function PostCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex animate-pulse flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
    >
      <div className="aspect-video bg-gray-200" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-20 rounded-full bg-gray-200" />
        <div className="h-5 w-4/5 rounded bg-gray-200" />
        <div className="space-y-2">
          <div className="h-3 rounded bg-gray-200" />
          <div className="h-3 rounded bg-gray-200" />
          <div className="h-3 w-2/3 rounded bg-gray-200" />
        </div>
        <div className="flex items-center gap-3 pt-2">
          <div className="h-8 w-8 rounded-full bg-gray-200" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/3 rounded bg-gray-200" />
            <div className="h-3 w-1/2 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default PostCardSkeleton;
