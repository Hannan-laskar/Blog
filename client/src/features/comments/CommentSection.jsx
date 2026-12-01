import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage } from '../../api/axios.js';
import Button from '../../components/ui/Button.jsx';
import Spinner from '../../components/ui/Spinner.jsx';
import CommentForm from './CommentForm.jsx';
import CommentItem from './CommentItem.jsx';
import { useAddComment, useComments } from './hooks.js';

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

  return <CommentForm onSubmit={(content) => addComment.mutateAsync(content)} />;
}

/** A post's comments: heading with the count, the form, the list, "Load more". */
function CommentSection({ post }) {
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

  // The list's total is the freshest; until it loads, use the post's copy
  const count = data?.total ?? post.commentCount;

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
        <div role="alert" className="mt-6 text-center">
          <p className="text-red-800">Couldn&apos;t load comments: {getErrorMessage(error)}</p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : data.comments.length === 0 ? (
        <p className="py-8 text-center text-gray-500">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <>
          <ul className="mt-4 divide-y divide-gray-200">
            {data.comments.map((comment) => (
              <CommentItem key={comment._id} comment={comment} postId={post._id} />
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
