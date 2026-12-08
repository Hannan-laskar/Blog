import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import CommentForm from './CommentForm.jsx';
import CommentItem from './CommentItem.jsx';
import { useAddComment, useComments } from './hooks.js';
import ErrorState from '../../components/ui/ErrorState.jsx';

// What goes above the list: the form, or why there isn't one
function CommentFormArea({ post }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const addComment = useAddComment(post._id);

  // Still checking the login: show nothing rather than a "Log in" flash
  if (loading) return null;

  if (post.status !== 'published') {
    return (
      <p className="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
        Comments open once this post is published.
      </p>
    );
  }

  if (!user) {
    return (
      <p className="rounded-lg bg-gray-100 px-4 py-3 text-sm text-gray-600">
        {/* Back to this post after logging in */}
        <Link to="/login" state={{ from: location }} className="font-medium">
          Log in to comment
        </Link>
      </p>
    );
  }

  return <CommentForm onSubmit={(content) => addComment.mutateAsync({ content })} />;
}

/** A post's comments: heading with the count, the form, the list, "Load more". */
function CommentSection({ post }) {
  const { user } = useAuth();
  // Replies, like comments, are for logged-in readers of published posts
  const canReply = Boolean(user) && post.status === 'published';
  const {
    data,
    isPending,
    isError,
    error,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
  } = useComments(post._id);

  // Every comment, replies included (the list's own total counts only
  // top-level ones, for paging). The post is refetched after each change.
  const count = post.commentCount;

  return (
    <section
      id="comments"
      aria-labelledby="comments-heading"
      className="mt-12 border-t border-gray-200 pt-8"
    >
      <h2 id="comments-heading" className="mb-6 text-xl">
        Comments {count > 0 && <span className="text-gray-500">({count})</span>}
      </h2>

      <CommentFormArea post={post} />

      {isPending ? (
        <div className="flex justify-center py-8">
          <Spinner label="Loading comments" />
        </div>
      ) : isError ? (
        <ErrorState what="comments" error={error} onRetry={refetch} variant="inline" />
      ) : data.comments.length === 0 ? (
        <p className="py-8 text-center text-gray-500">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-gray-200">
            {data.comments.map((comment) => (
              <CommentItem
                key={comment._id}
                comment={comment}
                postId={post._id}
                canReply={canReply}
              />
            ))}
          </ul>

          {hasNextPage && (
            <div className="mt-4 text-center">
              <Button
                variant="secondary"
                loading={isFetchingNextPage}
                onClick={() => fetchNextPage()}
              >
                Load more comments
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default CommentSection;
