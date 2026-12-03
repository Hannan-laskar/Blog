import { useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

// Same limit as the API (server/src/controllers/post.controller.js)
const MAX_SEARCH_LENGTH = 100;

export function SearchIcon({ className = 'h-5 w-5' }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className={className}>
      <path
        fillRule="evenodd"
        d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function SearchInput({ initial, onDone, autoFocus, className }) {
  const navigate = useNavigate();
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = inputRef.current.value.trim();
    // Nothing to search for: stay put
    if (!q) return inputRef.current.focus();
    navigate(`/search?q=${encodeURIComponent(q)}`);
    onDone?.();
  };

  return (
    <form role="search" onSubmit={handleSubmit} className={`relative ${className}`}>
      <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        ref={inputRef}
        type="search"
        name="q"
        defaultValue={initial}
        placeholder="Search posts…"
        aria-label="Search posts"
        maxLength={MAX_SEARCH_LENGTH}
        enterKeyHint="search"
        autoFocus={autoFocus}
        onKeyDown={(e) => e.key === 'Escape' && onDone?.()}
        className="block w-full rounded-lg border border-gray-300 bg-white py-1.5 pr-3 pl-9 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
      />
    </form>
  );
}

/**
 * A search box: Enter goes to /search?q=... (blank does nothing).
 * On the results page it shows the current query.
 *
 * @param {{ onDone?: () => void, autoFocus?: boolean, className?: string }} props
 *   onDone: called after a search, and on Escape
 */
function SearchForm({ onDone, autoFocus = false, className = '' }) {
  const { pathname } = useLocation();
  const [searchParams] = useSearchParams();
  const query = pathname === '/search' ? (searchParams.get('q') ?? '') : '';

  // The input is uncontrolled; the key starts it afresh when the query in
  // the URL changes (a new search, Back / Forward)
  return (
    <SearchInput
      key={query}
      initial={query}
      onDone={onDone}
      autoFocus={autoFocus}
      className={className}
    />
  );
}

export default SearchForm;
