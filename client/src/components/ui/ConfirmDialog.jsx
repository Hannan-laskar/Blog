import { useId } from 'react';
import Button from './Button.jsx';
import Modal from './Modal.jsx';

/**
 * A modal asking the user to confirm an action, e.g. deleting a post.
 * Cancel has focus when it opens, so pressing Enter by reflex is harmless.
 * While `loading`, it can't be cancelled (Escape and the backdrop included).
 *
 * @example
 * <ConfirmDialog
 *   open={Boolean(postToDelete)}
 *   title="Delete post?"
 *   message={`"${postToDelete?.title}" will be deleted. This can't be undone.`}
 *   confirmLabel="Delete"
 *   loading={deletePost.isPending}
 *   onConfirm={handleDelete}
 *   onCancel={() => setPostToDelete(null)}
 * />
 */
function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}) {
  const messageId = useId();

  return (
    <Modal open={open} title={title} onClose={onCancel} busy={loading} describedBy={messageId}>
      <p id={messageId} className="mt-2 text-sm text-gray-600">
        {message}
      </p>
      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onCancel} disabled={loading} autoFocus>
          {cancelLabel}
        </Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
