import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../hooks/useAuth.js';
import { useDeletePost, usePost } from '../features/posts/hooks.js';
import CommentSection from '../features/comments/CommentSection.jsx';
import LikeButton from '../features/posts/LikeButton.jsx';
import BookmarkButton from '../features/posts/BookmarkButton.jsx';
import PostStats from '../features/posts/PostStats.jsx';
import MarkdownRenderer from '../components/MarkdownRenderer.jsx';
import Avatar from '../components/ui/Avatar.jsx';
import AuthorLink from '../features/users/AuthorLink.jsx';
import Button from '../components/ui/Button.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import PageSpinner from '../components/ui/PageSpinner.jsx';
import { getErrorMessage } from '../api/axios.js';
import ErrorState from '../components/ui/ErrorState.jsx';
import PageMessage from '../components/ui/PageMessage.jsx';
import { buttonClass } from '../components/ui/buttonStyles.js';
import { canManage } from '../utils/permissions.js';

function PostNotFound() {
  return (
    <PageMessage title="Post not found">
      It may have been deleted, or the link is wrong.
    </PageMessage>
  );
}

function PostDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: post, isPending, isError, error, refetch } = usePost(slug);
  const deletePost = useDeletePost();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (isPending) return <PageSpinner />;

  if (isError) {
    // Drafts the viewer can't see also come back as 404
    if (error.response?.status === 404) return <PostNotFound />;
    return <ErrorState what="this post" error={error} onRetry={refetch} />;
  }

  // The API also checks this; here it only decides whether to show the buttons
  const canManagePost = canManage(post, user);
  const isDraft = post.status !== 'published';
  const date = post.publishedAt ?? post.createdAt;

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(post._id);
      toast.success('Post deleted');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirmOpen(false);
    }
  };

  return (
    <article className="mx-auto max-w-3xl">
      {isDraft && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          This is a <strong>draft</strong>. Only you{user?.role === 'admin' && ' and other admins'}{' '}
          can see it.
        </p>
      )}

      {post.coverImage && (
        <img
          src={post.coverImage}
          alt=""
          className="mb-8 aspect-video w-full rounded-xl object-cover"
        />
      )}

      <header>
        {post.category && (
          <Link
            to={`/category/${post.category.slug}`}
            className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 hover:bg-brand-100 hover:text-brand-800"
          >
            {post.category.name}
          </Link>
        )}
        <h1 className="mt-3 text-3xl leading-tight sm:text-4xl">{post.title}</h1>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-6">
          <div className="flex items-center gap-3">
            <Avatar user={post.author} size="md" />
            <div className="text-sm">
              <p>
                <AuthorLink author={post.author} className="font-medium" />
              </p>
              <p className="text-gray-500">
                {date && <time dateTime={date}>{format(new Date(date), 'MMMM d, yyyy')}</time>}
                {date && ' · '}
                {post.readingTime} min read
              </p>
            </div>
          </div>

          {/* Drafts have no readers yet */}
          {!isDraft && <PostStats post={post} size="md" />}

          {canManagePost && (
            <div className="flex gap-2">
              <Link to={`/posts/${post.slug}/edit`} className={buttonClass('secondary', 'sm')}>
                Edit
              </Link>
              <Button
                variant="danger"
                size="sm"
                loading={deletePost.isPending}
                onClick={() => setConfirmOpen(true)}
              >
                Delete
              </Button>
            </div>
          )}
        </div>
      </header>

      <MarkdownRenderer content={post.content} className="mt-8" />

      {/* Drafts can't be liked or saved (the API answers 404) */}
      {!isDraft && (
        <div className="mt-10 flex items-center gap-3">
          <LikeButton post={post} slug={slug} />
          <BookmarkButton post={post} slug={slug} />
        </div>
      )}

      {post.tags.length > 0 && (
        <ul className="mt-10 flex flex-wrap gap-2" aria-label="Tags">
          {post.tags.map((tag) => (
            <li key={tag}>
              <Link
                to={`/tag/${encodeURIComponent(tag)}`}
                className="block rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 hover:bg-gray-200 hover:text-gray-900"
              >
                #{tag}
              </Link>
            </li>
          ))}
        </ul>
      )}

      {post.author?.bio && (
        <aside className="mt-10 flex gap-4 rounded-xl bg-white p-6 ring-1 ring-gray-200">
          <Avatar user={post.author} size="lg" />
          <div>
            <p className="text-sm text-gray-500">Written by</p>
            <p>
              <AuthorLink author={post.author} className="font-semibold" />
            </p>
            <p className="mt-1 text-sm text-gray-600">{post.author.bio}</p>
          </div>
        </aside>
      )}

      <CommentSection post={post} />

      <ConfirmDialog
        open={confirmOpen}
        title="Delete post?"
        message={`"${post.title}" will be permanently deleted. This can't be undone.`}
        confirmLabel="Delete"
        loading={deletePost.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </article>
  );
}

export default PostDetailPage;
