import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import SearchForm, { SearchIcon } from './SearchForm.jsx';

/**
 * Phones only: a search icon in the navbar that opens a full-width search
 * box just below the bar. Wider screens show the box inline instead.
 */
function MobileSearch() {
  const { pathname } = useLocation();
  // The page it was opened on: going to another page closes it, with no
  // effect needed
  const [openOn, setOpenOn] = useState(null);
  const open = openOn === pathname;
  const buttonRef = useRef(null);

  const close = () => {
    setOpenOn(null);
    buttonRef.current?.focus();
  };

  return (
    <div className="sm:hidden">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpenOn(open ? null : pathname)}
        aria-expanded={open}
        aria-controls="mobile-search"
        aria-label={open ? 'Close search' : 'Search'}
        className="rounded-md p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      >
        <SearchIcon />
      </button>

      {open && (
        // Positioned against the sticky header: a full-width strip below it
        <div
          id="mobile-search"
          className="absolute inset-x-0 top-full border-b border-gray-200 bg-white shadow-sm"
        >
          <div className="container py-3">
            <SearchForm onDone={close} autoFocus />
          </div>
        </div>
      )}
    </div>
  );
}

export default MobileSearch;
