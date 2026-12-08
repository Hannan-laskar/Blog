import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useToggleBookmark } from './hooks.js';

const BOOKMARK =
  'M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z';

/** A bookmark ribbon, filled when `filled`. Decorative. */
export function BookmarkIcon({ filled = false, className = 'h-5 w-5' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      stroke="currentColor"
      fill={filled ? 'currentColor' : 'none'}
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={BOOKMARK} />
    </svg>
  );
}

/**
 * Save / unsave the post on its page. Updates at once (optimistic);
 * logged-out users are sent to log in and brought back here.
 *
 * @param {{ post: object, slug: string }} props
 *   slug: the post page's URL slug (the key its data is cached under)
 */
function BookmarkButton({ post, slug }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toggleBookmark = useToggleBookmark(slug);
  const saved = Boolean(post.isBookmarked);

  const handleClick = () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    toggleBookmark.mutate(post);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={user ? saved : undefined}
      title={user ? undefined : 'Log in to save this post'}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 ${
        saved
          ? 'bg-brand-50 text-brand-700 ring-brand-200 hover:bg-brand-100'
          : 'bg-white text-gray-700 ring-gray-300 hover:bg-gray-50 hover:text-brand-700'
      }`}
    >
      <BookmarkIcon filled={saved} />
      {saved ? 'Saved' : 'Save'}
    </button>
  );
}

export default BookmarkButton;
