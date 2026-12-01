import { useEffect, useId, useRef, useState } from 'react';

/**
 * Open/close state for a dropdown menu. While open, a click outside
 * `containerRef` or Escape closes it (Escape also puts focus back on the
 * button).
 *
 * @example
 * const { open, toggle, close, containerRef, buttonRef, menuId } = useDropdown();
 * <div ref={containerRef}>
 *   <button ref={buttonRef} onClick={toggle} aria-expanded={open} aria-controls={menuId}>Menu</button>
 *   {open && <div id={menuId}>…<Link onClick={close}>…</Link></div>}
 * </div>
 */
export function useDropdown() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const buttonRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e) => {
      if (!containerRef.current?.contains(e.target)) setOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return {
    open,
    toggle: () => setOpen((o) => !o),
    close: () => setOpen(false),
    containerRef,
    buttonRef,
    menuId,
  };
}
