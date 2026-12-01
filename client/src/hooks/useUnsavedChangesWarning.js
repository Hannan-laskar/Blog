import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';

const MESSAGE = 'You have unsaved changes. Leave this page and lose them?';

/**
 * Asks before leaving the page while `when` is true: for links and Back
 * inside the app (useBlocker) and for reloading or closing the tab
 * (beforeunload, which shows the browser's own message).
 *
 * `when` may be a function, checked at the moment of leaving. Use that to
 * let a just-saved form navigate away without being asked.
 *
 * @param {boolean | (() => boolean)} when
 */
export function useUnsavedChangesWarning(when) {
  const shouldWarn = () => (typeof when === 'function' ? when() : when);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      // Changing only ?query or #hash on the same page isn't leaving it
      shouldWarn() && currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    // A hook can't render ConfirmDialog, so this uses the browser's prompt
    if (window.confirm(MESSAGE)) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!shouldWarn()) return;
      e.preventDefault();
      // Older browsers need returnValue set to show the prompt
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  });
}
