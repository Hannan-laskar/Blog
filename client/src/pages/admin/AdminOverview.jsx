import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useAdminStats } from '../../features/admin/hooks.js';
import PostsPerMonthChart from '../../features/admin/PostsPerMonthChart.jsx';
import Avatar from '../../components/ui/Avatar.jsx';
import ErrorState from '../../components/ui/ErrorState.jsx';

// A white box with a title, used for each part of the overview
function Panel({ title, children, className = '' }) {
  return (
    <section className={`rounded-xl bg-white p-5 ring-1 ring-gray-200 ${className}`}>
      <h2 className="mb-4 text-base font-semibold text-gray-900">{title}</h2>
      {children}
    </section>
  );
}

function StatCard({ label, value, hint }) {
  return (
    <div className="rounded-xl bg-white p-5 ring-1 ring-gray-200">
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="mt-1 text-3xl font-semibold text-gray-900 tabular-nums">
        {value.toLocaleString()}
      </dd>
      {hint && <dd className="mt-1 text-xs text-gray-500">{hint}</dd>}
    </div>
  );
}

const ROLE_STYLES = {
  admin: 'bg-purple-50 text-purple-700',
  author: 'bg-brand-50 text-brand-700',
  user: 'bg-gray-100 text-gray-700',
};

// Grey placeholders in the shape of the page while the stats load
function OverviewSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-hidden="true">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-xl bg-gray-100" />
        ))}
      </div>
      <div className="h-80 rounded-xl bg-gray-100" />
    </div>
  );
}

/** /admin: site totals, posts per month, top posts and newest users. */
function AdminOverview() {
  const { data, isPending, isError, error, refetch } = useAdminStats();

  return (
    <section>
      <h1 className="mb-6 text-3xl">Overview</h1>

      {isPending ? (
        <>
          <OverviewSkeleton />
          <p className="sr-only" role="status">
            Loading stats
          </p>
        </>
      ) : isError ? (
        <ErrorState what="the stats" error={error} onRetry={refetch} variant="box" />
      ) : (
        <div className="space-y-6">
          <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Users" value={data.totals.users} />
            <StatCard
              label="Posts"
              value={data.totals.posts}
              hint={`${data.totals.publishedPosts.toLocaleString()} published · ${data.totals.draftPosts.toLocaleString()} drafts`}
            />
            <StatCard label="Comments" value={data.totals.comments} hint="Replies included" />
            <StatCard label="Categories" value={data.totals.categories} />
          </dl>

          <Panel title="Posts published per month">
            <PostsPerMonthChart data={data.postsPerMonth} />
          </Panel>

          <div className="grid gap-6 xl:grid-cols-2">
            <Panel title="Most viewed posts">
              {data.topPosts.length === 0 ? (
                <p className="text-sm text-gray-500">No published posts yet.</p>
              ) : (
                <ol className="divide-y divide-gray-100">
                  {data.topPosts.map((post, i) => (
                    <li key={post._id} className="flex items-center gap-3 py-3">
                      <span
                        aria-hidden="true"
                        className="w-5 text-lg font-bold text-gray-300 tabular-nums"
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/posts/${post.slug}`}
                          className="block truncate font-medium text-gray-900 hover:text-brand-600"
                        >
                          {post.title}
                        </Link>
                        <p className="text-xs text-gray-500">
                          by {post.author?.name ?? 'Deleted user'}
                        </p>
                      </div>
                      <p className="shrink-0 text-right text-sm text-gray-600 tabular-nums">
                        {post.views.toLocaleString()} {post.views === 1 ? 'view' : 'views'}
                        <span className="block text-xs text-gray-400">
                          {post.likeCount} {post.likeCount === 1 ? 'like' : 'likes'} ·{' '}
                          {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
                        </span>
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>

            <Panel title="Newest users">
              <ul className="divide-y divide-gray-100">
                {data.newestUsers.map((u) => (
                  <li key={u._id} className="flex items-center gap-3 py-3">
                    <Avatar user={u} size="sm" />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/authors/${u._id}`}
                        className="block truncate font-medium text-gray-900 hover:text-brand-600"
                      >
                        {u.name}
                      </Link>
                      <p className="truncate text-xs text-gray-500">{u.email}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="flex gap-1">
                        {!u.isActive && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                            Banned
                          </span>
                        )}
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${ROLE_STYLES[u.role]}`}
                        >
                          {u.role}
                        </span>
                      </span>
                      <time dateTime={u.createdAt} className="text-xs text-gray-400">
                        {formatDistanceToNow(new Date(u.createdAt), { addSuffix: true })}
                      </time>
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          </div>
        </div>
      )}
    </section>
  );
}

export default AdminOverview;
