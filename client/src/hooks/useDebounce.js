import { useEffect, useState } from 'react';

/**
 * Returns `value`, but only once it has stopped changing for `delay` ms.
 * While the user is typing, the returned value stays at the last settled
 * one, so a search request is sent when they pause, not on every key.
 *
 * @template T
 * @param {T} value
 * @param {number} [delay=300] milliseconds
 * @returns {T}
 *
 * @example
 * const [text, setText] = useState('');
 * const query = useDebounce(text.trim(), 300);
 * const { data } = usePosts({ search: query });
 */
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    // Each change starts a new timer and cancels the previous one, so only
    // the last value in a burst of changes gets through
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
