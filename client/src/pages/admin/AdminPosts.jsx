import { useState } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAdminDeletePost, useAdminPosts } from '../../features/admin/hooks.js';
import {
  EmptyRow,
  SearchBox,
  Select,
  TABLE,
  TABLE_WRAP,
  THEAD,
} from '../../features/admin/tableControls.jsx';
import { useTableSearch } from '../../features/admin/useTableSearch.js';
import { getErrorMessage } from '../../api/axios.js';
import Button from '../../components/ui/Button.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import { buttonClass } from '../../components/ui/buttonStyles.js';

const PAGE_SIZE = 20;

function StatusBadge({ status }) {
  return status === 'published' ? (
    <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
      Published
    </span>
  ) : (
    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
      Draft
    </span>
  );
}

/** /admin/posts: every post on the site, drafts included, to edit or remove. */
function AdminPosts() {
  const { text, setText, search, page, setPage, filterChanged } = useTableSearch();
  const [status, setStatus] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const deletePost = useAdminDeletePost();

  const params = {
    ...(search && { search }),
    ...(status && { status }),
    page,
    limit: PAGE_SIZE,
  };
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminPosts(params);
  const total = data?.pagination.total ?? 0;
  const filtered = Boolean(search || status);

  const handleDelete = () =>
    deletePost.mutate(toDelete._id, {
      onSuccess: () => {
        toast.success(`"${toDelete.title}" was deleted`);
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
        <h1 className="text-3xl">Posts</h1>
        {data && (
          <p className="text-sm text-gray-500" aria-live="polite">
            {total.toLocaleString()} {total === 1 ? 'post' : 'posts'}
            {filtered && ' found'}
          </p>
        )}
      </header>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <SearchBox
          value={text}
          onChange={setText}
          label="Search posts by title"
          placeholder="Search by title…"
        />
        <Select
          label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            filterChanged();
          }}
        >
          <option value="">All posts</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </Select>
      </div>

      {isError ? (
        <ErrorState what="posts" error={error} onRetry={refetch} variant="box" />
      ) : (
        <>
          <div
            className={`${TABLE_WRAP} ${isPlaceholderData ? 'opacity-60' : ''}`}
            aria-busy={isPending || isPlaceholderData || undefined}
          >
            <table className={TABLE}>
              <thead className={THEAD}>
                <tr>
                  <th scope="col" className="py-3 pr-4 pl-4">
                    Title
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Author
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Views
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Updated
                  </th>
                  <th scope="col" className="py-3 pr-4 pl-4">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {isPending ? (
                  <EmptyRow colSpan={6}>Loading posts…</EmptyRow>
                ) : data.posts.length === 0 ? (
                  <EmptyRow colSpan={6}>
                    {filtered ? 'No posts match these filters.' : 'No posts yet.'}
                  </EmptyRow>
                ) : (
                  data.posts.map((post) => (
                    <tr key={post._id}>
                      <td className="max-w-xs py-3 pr-4 pl-4">
                        {/* Admins can open drafts too */}
                        <Link
                          to={`/posts/${post.slug}`}
                          className="line-clamp-2 font-medium text-gray-900 hover:text-brand-600"
                        >
                          {post.title}
                        </Link>
                        {post.category && (
                          <p className="text-xs text-gray-500">{post.category.name}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {post.author ? (
                          <Link
                            to={`/authors/${post.author._id}`}
                            className="text-gray-700 hover:text-brand-600"
                          >
                            {post.author.name}
                          </Link>
                        ) : (
                          <span className="text-gray-500">Deleted user</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={post.status} />
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-600 tabular-nums">
                        {post.views.toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-sm whitespace-nowrap text-gray-600">
                        <time dateTime={post.updatedAt}>
                          {format(new Date(post.updatedAt), 'MMM d, yyyy')}
                        </time>
                      </td>
                      <td className="py-3 pr-4 pl-4">
                        <div className="flex justify-end gap-2">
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
                            aria-label={`Delete "${post.title}"`}
                            loading={deletePost.isPending && deletePost.variables === post._id}
                            disabled={deletePost.isPending}
                            onClick={() => setToDelete(post)}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            totalPages={data?.pagination.totalPages ?? 0}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete post?"
        message={
          toDelete
            ? `"${toDelete.title}" by ${toDelete.author?.name ?? 'a deleted user'} will be permanently deleted, with its comments. This can't be undone.`
            : ''
        }
        confirmLabel="Delete"
        loading={deletePost.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </section>
  );
}

export default AdminPosts;
