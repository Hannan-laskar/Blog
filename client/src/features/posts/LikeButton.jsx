import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import { useToggleLike } from './hooks.js';

const HEART =
  'M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z';

/** A heart, filled when `filled`. Decorative: the text says what it means. */
export function HeartIcon({ filled = false, className = 'h-5 w-5' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      strokeWidth="1.5"
      stroke="currentColor"
      fill={filled ? 'currentColor' : 'none'}
      className={className}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d={HEART} />
    </svg>
  );
}

/**
 * Like / unlike the post on its page. The heart fills at once (optimistic);
 * logged-out users are sent to log in and brought back here.
 *
 * @param {{ post: object, slug: string }} props
 *   slug: the post page's URL slug (the key its data is cached under)
 */
function LikeButton({ post, slug }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const toggleLike = useToggleLike(slug);
  const liked = Boolean(post.isLiked);
  const count = post.likeCount ?? 0;

  const handleClick = () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    toggleLike.mutate(post);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={user ? liked : undefined}
      aria-label={`${liked ? 'Unlike' : 'Like'} this post (${count} ${count === 1 ? 'like' : 'likes'})`}
      title={user ? undefined : 'Log in to like this post'}
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors ring-inset focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 ${
        liked
          ? 'bg-red-50 text-red-600 ring-red-200 hover:bg-red-100'
          : 'bg-white text-gray-700 ring-gray-300 hover:bg-gray-50 hover:text-red-600'
      }`}
    >
      <HeartIcon
        filled={liked}
        className={`h-5 w-5 ${liked ? 'scale-110' : ''} transition-transform`}
      />
      <span className="tabular-nums">{count}</span>
    </button>
  );
}

export default LikeButton;
