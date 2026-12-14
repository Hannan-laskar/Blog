import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAdminComments, useAdminDeleteComment } from '../../features/admin/hooks.js';
import { SearchBox } from '../../features/admin/tableControls.jsx';
import { useTableSearch } from '../../features/admin/useTableSearch.js';
import { getErrorMessage } from '../../api/axios.js';
import Avatar from '../../components/ui/Avatar.jsx';
import Button from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Pagination from '../../components/ui/Pagination.jsx';

const PAGE_SIZE = 20;

/** /admin/comments: the newest comments across the site, to remove. */
function AdminComments() {
  const { text, setText, search, page, setPage } = useTableSearch();
  const [toDelete, setToDelete] = useState(null);
  const deleteComment = useAdminDeleteComment();

  const params = { ...(search && { search }), page, limit: PAGE_SIZE };
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminComments(params);
  const total = data?.pagination.total ?? 0;

  const handleDelete = () =>
    deleteComment.mutate(toDelete._id, {
      onSuccess: () => {
        toast.success('Comment deleted');
        setToDelete(null);
      },
      onError: (err) => {
        toast.error(getErrorMessage(err));
        setToDelete(null);
      },
    });

  return (
    <section>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl">Comments</h1>
        {data && (
          <p className="text-sm text-gray-500" aria-live="polite">
            {total.toLocaleString()} {total === 1 ? 'comment' : 'comments'}
            {search && ' found'}
          </p>
        )}
      </header>

      <div className="mb-4 flex">
        <SearchBox
          value={text}
          onChange={setText}
          label="Search comments by text"
          placeholder="Search comment text…"
        />
      </div>

      {isError ? (
        <ErrorState what="comments" error={error} onRetry={refetch} variant="box" />
      ) : isPending ? (
        <p className="py-12 text-center text-gray-500">Loading comments…</p>
      ) : data.comments.length === 0 ? (
        <p className="rounded-xl bg-white py-12 text-center text-gray-500 ring-1 ring-gray-200">
          {search ? 'No comments match this search.' : 'No comments yet.'}
        </p>
      ) : (
        <>
          <ul
            className={`divide-y divide-gray-100 rounded-xl bg-white ring-1 ring-gray-200 ${isPlaceholderData ? 'opacity-60' : ''}`}
            aria-busy={isPlaceholderData || undefined}
          >
            {data.comments.map((c) => (
              <li key={c._id} className="flex gap-3 p-4">
                <Avatar user={c.author} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="font-medium text-gray-900">
                      {c.author?.name ?? 'Deleted user'}
                    </span>
                    <time
                      dateTime={c.createdAt}
                      title={format(new Date(c.createdAt), "MMM d, yyyy 'at' h:mm a")}
                      className="text-gray-500"
                    >
                      {formatDistanceToNow(new Date(c.createdAt), { addSuffix: true })}
                    </time>
                    {c.parentComment && (
                      <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                        Reply
                      </span>
                    )}
                  </p>
                  {/* A long comment shows its first lines only */}
                  <p className="mt-1 line-clamp-3 break-words whitespace-pre-line text-gray-800">
                    {c.content}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    on{' '}
                    {c.post ? (
                      <Link
                        to={`/posts/${c.post.slug}#comments`}
                        className="font-medium text-gray-700 hover:text-brand-600"
                      >
                        {c.post.title}
                      </Link>
                    ) : (
                      'a deleted post'
                    )}
                  </p>
                </div>
                <div className="shrink-0">
                  <Button
                    variant="danger"
                    size="sm"
                    aria-label={`Delete comment by ${c.author?.name ?? 'a deleted user'}`}
                    loading={deleteComment.isPending && deleteComment.variables === c._id}
                    disabled={deleteComment.isPending}
                    onClick={() => setToDelete(c)}
                  >
                    Delete
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <Pagination page={page} totalPages={data.pagination.totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title={toDelete?.parentComment ? 'Delete reply?' : 'Delete comment?'}
        message={
          toDelete?.parentComment
            ? "This reply will be permanently deleted. This can't be undone."
            : "This comment and any replies to it will be permanently deleted. This can't be undone."
        }
        confirmLabel="Delete"
        loading={deleteComment.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}

export default AdminComments;
