import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import { useDeletePost, useMyPosts } from '../features/posts/hooks.js';
import Pagination from '../components/ui/Pagination.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { getErrorMessage } from '../api/axios.js';
import ErrorState from '../components/ui/ErrorState.jsx';
import { buttonClass } from '../components/ui/buttonStyles.js';
import PostStats from '../features/posts/PostStats.jsx';

const PAGE_SIZE = 10;

// URL params for a tab and page. All and page 1 are left out: /dashboard
const toParams = (status, page) => ({
  ...(status && { status }),
  ...(page > 1 && { page: String(page) }),
});

const TABS = [
  { status: '', label: 'All', empty: "You haven't written anything yet." },
  { status: 'published', label: 'Published', empty: "You haven't published anything yet." },
  { status: 'draft', label: 'Drafts', empty: 'No drafts. Everything you wrote is published!' },
];

// Primary-button look for a <Link>
const PRIMARY_LINK =
  'inline-flex items-center gap-1 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 hover:text-white';

function StatusBadge({ status }) {
  return status === 'published' ? (
    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-green-200">
      Published
    </span>
  ) : (
    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
      Draft
    </span>
  );
}

function RowSkeleton() {
  return (
    <li aria-hidden="true" className="flex animate-pulse items-center gap-4 px-4 py-4">
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 rounded bg-gray-200" />
        <div className="h-3 w-1/3 rounded bg-gray-200" />
      </div>
      <div className="h-8 w-28 rounded bg-gray-200" />
    </li>
  );
}

function DashboardPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  // Unknown ?status= values fall back to All
  const tab = TABS.find((t) => t.status === searchParams.get('status')) ?? TABS[0];
  const pageParam = Number(searchParams.get('page'));
  const page = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;

  const { data, isPending, isError, error, refetch, isPlaceholderData } = useMyPosts({
    ...(tab.status && { status: tab.status }),
    page,
    limit: PAGE_SIZE,
  });
  const deletePost = useDeletePost();
  // The post waiting for the user to confirm deletion; null = dialog closed
  const [postToDelete, setPostToDelete] = useState(null);
  const totalPages = data?.pagination.totalPages ?? 0;
  const pastEnd = totalPages > 0 && page > totalPages;

  // ?status= and ?page= live in the URL, so Back and shared links work
  const setParams = ({ status = tab.status, page: p = 1 }) => setSearchParams(toParams(status, p));

  // Deleting the last post on the last page leaves an empty page: step back
  useEffect(() => {
    if (!isPlaceholderData && pastEnd) {
      setSearchParams(toParams(tab.status, totalPages), { replace: true });
    }
  }, [isPlaceholderData, pastEnd, tab.status, totalPages, setSearchParams]);

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(postToDelete._id);
      toast.success('Post deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPostToDelete(null);
    }
  };

  const posts = data?.posts ?? [];
  const showSkeletons = isPending || pastEnd || (isPlaceholderData && posts.length === 0);

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">Dashboard</h1>
          <p className="mt-1 text-gray-600">Hi {user.name}! Here are your posts.</p>
        </div>
        <Link to="/posts/new" className={PRIMARY_LINK}>
          <span aria-hidden="true">+</span> New Post
        </Link>
      </header>

      <nav aria-label="Filter posts" className="mb-4 flex gap-1 border-b border-gray-200">
        {TABS.map((t) => {
          const active = t === tab;
          return (
            <button
              key={t.label}
              type="button"
              onClick={() => setParams({ status: t.status })}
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

      {isError ? (
        <ErrorState what="your posts" error={error} onRetry={refetch} variant="box" />
      ) : showSkeletons ? (
        <ul
          role="status"
          aria-label="Loading posts"
          className="divide-y divide-gray-200 rounded-lg bg-white ring-1 ring-gray-200"
        >
          {Array.from({ length: 4 }, (_, i) => (
            <RowSkeleton key={i} />
          ))}
        </ul>
      ) : posts.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
          <p className="text-gray-600">{tab.empty}</p>
          {tab.status === 'published' && (
            <p className="mt-1 text-sm text-gray-500">Publish a draft to share it with everyone.</p>
          )}
          <Link to="/posts/new" className={`${PRIMARY_LINK} mt-4`}>
            {tab.status ? 'Write a post' : 'Write your first post'}
          </Link>
        </div>
      ) : (
        <>
          <ul
            className={`divide-y divide-gray-200 rounded-lg bg-white ring-1 ring-gray-200 ${
              isPlaceholderData ? 'opacity-60' : ''
            }`}
            aria-busy={isPlaceholderData || undefined}
          >
            {posts.map((post) => {
              const deleting = deletePost.isPending && deletePost.variables === post._id;
              return (
                <li
                  key={post._id}
                  className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <StatusBadge status={post.status} />
                      {post.category && (
                        <span className="text-xs text-gray-500">{post.category.name}</span>
                      )}
                    </div>
                    <Link
                      to={`/posts/${post.slug}`}
                      className="mt-1 block truncate font-medium text-gray-900 hover:text-brand-600"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 text-sm text-gray-500">
                      Updated{' '}
                      <time
                        dateTime={post.updatedAt}
                        title={new Date(post.updatedAt).toLocaleString()}
                      >
                        {formatDistanceToNow(new Date(post.updatedAt), { addSuffix: true })}
                      </time>
                    </p>
                  </div>
                  {/* Stats column: drafts have no readers yet */}
                  <div className="sm:w-44 sm:shrink-0">
                    {post.status === 'published' ? (
                      <PostStats post={post} only={['views', 'likeCount', 'commentCount']} />
                    ) : (
                      <p className="text-xs text-gray-400">Not published</p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Link
                      to={`/posts/${post.slug}/edit`}
                      aria-label={`Edit "${post.title}"`}
                      className={buttonClass('secondary', 'sm')}
                    >
                      Edit
                    </Link>
                    <Button
                      variant="danger"
                      size="sm"
                      loading={deleting}
                      disabled={deletePost.isPending}
                      aria-label={`Delete "${post.title}"`}
                      onClick={() => setPostToDelete(post)}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={(p) => setParams({ page: p })}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(postToDelete)}
        title="Delete post?"
        message={`"${postToDelete?.title}" will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete"
        loading={deletePost.isPending}
        onConfirm={handleDelete}
        onCancel={() => setPostToDelete(null)}
      />
    </section>
  );
}

export default DashboardPage;
