import { useEffect, useId, useRef } from 'react';

/**
 * A modal window with a title, built on the native <dialog> element: it
 * keeps keyboard focus inside, hides the rest of the page from screen
 * readers, and closes on Escape or a click on the backdrop.
 *
 * Its content is only rendered while open, so autoFocus and form state start
 * fresh each time it opens.
 *
 * @param {{ open: boolean, title: string, onClose: () => void, busy?: boolean,
 *   describedBy?: string, children: React.ReactNode }} props
 *   busy: while true, Escape and the backdrop don't close it (an action is running)
 *   describedBy: id of the element that describes it (for screen readers)
 */
function Modal({ open, title, onClose, busy = false, describedBy, children }) {
  const ref = useRef(null);
  const titleId = useId();

  // The dialog's open state follows the `open` prop
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Escape: the browser would close the dialog by itself; let the parent
  // decide instead (and not while something is running)
  const handleCancelEvent = (e) => {
    e.preventDefault();
    if (!busy) onClose();
  };

  // A click on the <dialog> element itself (not its content) is the backdrop
  const handleClick = (e) => {
    if (e.target === ref.current && !busy) onClose();
  };

  return (
    <dialog
      ref={ref}
      onCancel={handleCancelEvent}
      onClick={handleClick}
      aria-labelledby={titleId}
      aria-describedby={describedBy}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl bg-white p-0 shadow-xl backdrop:bg-gray-900/50"
    >
      {open && (
        <div className="p-6">
          <h2 id={titleId} className="text-lg">
            {title}
          </h2>
          {children}
        </div>
      )}
    </dialog>
  );
}

export default Modal;
