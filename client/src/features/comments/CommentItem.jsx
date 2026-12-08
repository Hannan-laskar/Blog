import { useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage } from '../../api/axios.js';
import Avatar from '../../components/ui/Avatar.jsx';
import AuthorLink from '../users/AuthorLink.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import CommentForm from './CommentForm.jsx';
import { useAddComment, useDeleteComment, useUpdateComment } from './hooks.js';
import { canManage, isOwner } from '../../utils/permissions.js';

// Text-style buttons for the comment's actions
const ACTION =
  'rounded text-sm font-medium text-gray-500 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-60';

/**
 * One comment: author, time, text, Edit / Delete when allowed, and for a
 * top-level comment a Reply button and its replies (indented, behind a
 * "View N replies" toggle).
 *
 * @param {{ comment: object, postId: string, canReply?: boolean, isReply?: boolean }} props
 *   canReply: the viewer may reply (logged in, post published)
 */
function CommentItem({ comment, postId, canReply = false, isReply = false }) {
  const { user } = useAuth();
  const updateComment = useUpdateComment(postId);
  const deleteComment = useDeleteComment(postId);
  const addReply = useAddComment(postId);
  const [editing, setEditing] = useState(false);
  const [replying, setReplying] = useState(false);
  const [showReplies, setShowReplies] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const replies = comment.replies ?? [];
  // Replies go one level deep: no Reply on a reply
  const showReplyButton = canReply && !isReply;

  // The API also checks these; here they only decide which buttons to show.
  // Admins may delete anyone's comment but not edit it.
  const canEdit = isOwner(comment, user);
  const canDelete = canManage(comment, user);

  const created = new Date(comment.createdAt);
  // A new comment's createdAt and updatedAt are the same moment
  const edited = comment.updatedAt !== comment.createdAt;

  const handleSave = async (content) => {
    await updateComment.mutateAsync({ id: comment._id, content });
    setEditing(false);
  };

  const handleReply = async (content) => {
    await addReply.mutateAsync({ content, parentComment: comment._id });
    setReplying(false);
    // Show the conversation, new reply included
    setShowReplies(true);
  };

  const handleDelete = async () => {
    try {
      await deleteComment.mutateAsync(comment._id);
      toast.success('Comment deleted');
    } catch (err) {
      toast.error(getErrorMessage(err));
      setConfirmOpen(false);
    }
  };

  return (
    <li className={`flex gap-3 ${isReply ? 'py-3' : 'py-5'}`}>
      <Avatar user={comment.author} size="sm" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 text-sm">
          <AuthorLink author={comment.author} className="font-medium" />
          <time
            dateTime={comment.createdAt}
            title={format(created, "MMMM d, yyyy 'at' h:mm a")}
            className="text-gray-500"
          >
            {formatDistanceToNow(created, { addSuffix: true })}
          </time>
          {edited && <span className="text-gray-400">(edited)</span>}
        </div>

        {editing ? (
          <div className="mt-2">
            <CommentForm
              initialValue={comment.content}
              label="Edit your comment"
              submitLabel="Save"
              autoFocus
              onSubmit={handleSave}
              onCancel={() => setEditing(false)}
            />
          </div>
        ) : (
          <>
            {/* Plain text, not Markdown; keep the line breaks people typed */}
            <p className="mt-1 whitespace-pre-line break-words text-gray-800">{comment.content}</p>

            {(showReplyButton || canEdit || canDelete) && (
              <div className="mt-2 flex gap-4">
                {showReplyButton && (
                  <button
                    type="button"
                    className={ACTION}
                    aria-expanded={replying}
                    onClick={() => setReplying((r) => !r)}
                  >
                    Reply
                  </button>
                )}
                {canEdit && (
                  <button type="button" className={ACTION} onClick={() => setEditing(true)}>
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    className={`${ACTION} hover:text-red-700`}
                    disabled={deleteComment.isPending}
                    onClick={() => setConfirmOpen(true)}
                  >
                    Delete
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {replying && (
          <div className="mt-3">
            <CommentForm
              label={`Reply to ${comment.author?.name ?? 'this comment'}`}
              submitLabel="Reply"
              placeholder="Write a reply…"
              autoFocus
              onSubmit={handleReply}
              onCancel={() => setReplying(false)}
            />
          </div>
        )}

        {replies.length > 0 && (
          <div className="mt-3">
            <button
              type="button"
              className={`${ACTION} text-brand-700 hover:text-brand-800`}
              aria-expanded={showReplies}
              aria-controls={`replies-${comment._id}`}
              onClick={() => setShowReplies((s) => !s)}
            >
              {showReplies
                ? 'Hide replies'
                : `View ${replies.length} ${replies.length === 1 ? 'reply' : 'replies'}`}
            </button>
            {showReplies && (
              // Indented under the comment, with a line down the left
              <ul
                id={`replies-${comment._id}`}
                aria-label={`Replies to ${comment.author?.name ?? 'this comment'}`}
                className="mt-1 border-l-2 border-gray-100 pl-4"
              >
                {replies.map((reply) => (
                  <CommentItem key={reply._id} comment={reply} postId={postId} isReply />
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title={isReply ? 'Delete reply?' : 'Delete comment?'}
        message={
          replies.length > 0
            ? `This comment and its ${replies.length} ${replies.length === 1 ? 'reply' : 'replies'} will be permanently deleted. This can't be undone.`
            : `This ${isReply ? 'reply' : 'comment'} will be permanently deleted. This can't be undone.`
        }
        confirmLabel="Delete"
        loading={deleteComment.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
}

export default CommentItem;
