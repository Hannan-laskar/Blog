import { useEffect, useId, useRef } from 'react';
import Button from './Button.jsx';

/**
 * A modal asking the user to confirm an action, e.g. deleting a post.
 *
 * Built on the native <dialog> element, which keeps keyboard focus inside the
 * dialog, closes on Escape and hides the rest of the page from screen readers.
 * Cancel has focus when it opens, so pressing Enter by reflex is harmless.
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
  const ref = useRef(null);
  const ids = useId();

  // The dialog's open state follows the `open` prop
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Escape: the browser would close the dialog by itself; let the parent
  // decide instead (and don't allow it while the action is running)
  const handleCancelEvent = (e) => {
    e.preventDefault();
    if (!loading) onCancel();
  };

  // A click on the <dialog> element itself (not its content) is the backdrop
  const handleClick = (e) => {
    if (e.target === ref.current && !loading) onCancel();
  };

  return (
    <dialog
      ref={ref}
      onCancel={handleCancelEvent}
      onClick={handleClick}
      aria-labelledby={`${ids}-title`}
      aria-describedby={`${ids}-message`}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 shadow-xl backdrop:bg-gray-900/50"
    >
      {/* Only rendered while open, so autoFocus applies each time it opens */}
      {open && (
        <div className="p-6">
          <h2 id={`${ids}-title`} className="text-lg">
            {title}
          </h2>
          <p id={`${ids}-message`} className="mt-2 text-sm text-gray-600">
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
        </div>
      )}
    </dialog>
  );
}

export default ConfirmDialog;
