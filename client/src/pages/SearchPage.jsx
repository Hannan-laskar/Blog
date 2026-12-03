import { useEffect, useEffectEvent, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce.js';
import PostFeed from '../features/posts/PostFeed.jsx';
import { SearchIcon } from '../components/layout/SearchForm.jsx';
import { searchTerms } from '../utils/searchTerms.js';

// Same limit as the API (server/src/controllers/post.controller.js)
const MAX_SEARCH_LENGTH = 100;

/**
 * /search?q=...: results update as you type, and the URL always holds the
 * current search, so it can be shared or bookmarked.
 *
 * The input is the user's text; `q` in the URL is what's searched. Typing
 * updates the URL once the user pauses (debounced). The URL can also change
 * from outside (the navbar search, Back / Forward), and then the input
 * follows it, even if that happens before the debounce has caught up.
 */
function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') ?? '').trim();

  const [text, setText] = useState(q);
  const debounced = useDebounce(text.trim(), 300);

  // The query this page last settled on: from the user's typing (once
  // debounced), or taken from the URL. A change to `q` that doesn't match it
  // came from outside: the navbar search, a link, or Back / Forward.
  const [ownQ, setOwnQ] = useState(q);

  // These run while rendering (not in effects), so the input never shows a
  // stale value for a frame.
  const [lastDebounced, setLastDebounced] = useState(debounced);
  if (debounced !== lastDebounced) {
    setLastDebounced(debounced);
    setOwnQ(debounced);
  }
  const [lastQ, setLastQ] = useState(q);
  if (q !== lastQ) {
    setLastQ(q);
    // From our own typing, q is what was typed: leave the input alone, so
    // letters typed since then aren't lost. From outside: show it.
    if (q !== ownQ) {
      setText(q);
      setOwnQ(q);
    }
  }

  // Typing paused: put the search in the URL, back on page 1. replace, so
  // every pause doesn't add a history entry. An effect event, so it runs
  // only when the typed text settles, never because the URL changed.
  const pushSearch = useEffectEvent((value) => {
    if (value !== q) setSearchParams(value ? { q: value } : {}, { replace: true });
  });
  useEffect(() => {
    pushSearch(debounced);
  }, [debounced]);

  return (
    <section>
      <h1 className="sr-only">Search</h1>

      <form role="search" onSubmit={(e) => e.preventDefault()} className="relative mb-8">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-4 h-6 w-6 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Search posts by title, tag or content…"
          aria-label="Search posts"
          maxLength={MAX_SEARCH_LENGTH}
          enterKeyHint="search"
          autoFocus
          className="block w-full rounded-xl border border-gray-300 bg-white py-3.5 pr-4 pl-13 text-lg text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-200 focus:outline-none"
        />
      </form>

      {q ? (
        <PostFeed
          filters={{ search: q }}
          highlight={searchTerms(q)}
          emptyMessage={`No posts match "${q}". Try different or fewer words.`}
          summary={({ total, loading }) => (
            <p className="mb-6 text-sm text-gray-600" aria-live="polite">
              {loading
                ? 'Searching…'
                : total > 0 && (
                    <>
                      {total} {total === 1 ? 'result' : 'results'} for{' '}
                      <span className="font-medium text-gray-900">&quot;{q}&quot;</span>
                    </>
                  )}
            </p>
          )}
        />
      ) : (
        <div className="py-16 text-center text-gray-500">
          <p className="text-lg">Start typing to search posts.</p>
          <p className="mt-2 text-sm">
            Tip: use &quot;quotes&quot; for an exact phrase, or -word to leave a word out.
          </p>
        </div>
      )}
    </section>
  );
}

export default SearchPage;
