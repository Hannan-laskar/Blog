import { useState } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth.js';
import { getErrorMessage } from '../../api/axios.js';
import Avatar from '../../components/ui/Avatar.jsx';
import AuthorLink from '../users/AuthorLink.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import CommentForm from './CommentForm.jsx';
import { useDeleteComment, useUpdateComment } from './hooks.js';
import { canManage, isOwner } from '../../utils/permissions.js';

// Text-style buttons for the comment's actions
const ACTION =
  'rounded text-sm font-medium text-gray-500 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-brand-600 disabled:opacity-60';

/** One comment: author, time, text, and Edit / Delete when allowed. */
function CommentItem({ comment, postId }) {
  const { user } = useAuth();
  const updateComment = useUpdateComment(postId);
  const deleteComment = useDeleteComment(postId);
  const [editing, setEditing] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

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
    <li className="flex gap-3 py-5">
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

            {(canEdit || canDelete) && (
              <div className="mt-2 flex gap-4">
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
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete comment?"
        message="This comment will be permanently deleted. This can't be undone."
        confirmLabel="Delete"
        loading={deleteComment.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </li>
  );
}

export default CommentItem;
