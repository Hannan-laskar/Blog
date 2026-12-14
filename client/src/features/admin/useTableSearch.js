import { useState } from 'react';
import { useDebounce } from '../../hooks/useDebounce.js';

/**
 * State for a searchable, paged admin table: the text typed, the debounced
 * search to send, and the page, which goes back to 1 whenever the search
 * changes. Call `filterChanged()` when another filter changes, for the same.
 */
export function useTableSearch() {
  const [text, setText] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebounce(text.trim(), 300);

  // Done while rendering, so the old page number is never sent with the
  // new search
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setPage(1);
  }

  return { text, setText, search, page, setPage, filterChanged: () => setPage(1) };
}
