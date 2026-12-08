import { HeartIcon } from './LikeButton.jsx';

function CommentIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 20.25c4.97 0 9-3.694 9-8.25s-4.03-8.25-9-8.25S3 7.444 3 12c0 2.104.859 4.023 2.273 5.48.432.447.74 1.04.586 1.641a4.483 4.483 0 0 1-.923 1.785A5.969 5.969 0 0 0 6 21c1.282 0 2.47-.402 3.445-1.087.81.22 1.668.337 2.555.337Z"
      />
    </svg>
  );
}

function EyeIcon({ className }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  );
}

// 950 -> "950", 1234 -> "1.2K", 2500000 -> "2.5M"
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 });

const STATS = [
  { key: 'likeCount', Icon: HeartIcon, one: 'like', many: 'likes' },
  { key: 'commentCount', Icon: CommentIcon, one: 'comment', many: 'comments' },
  { key: 'views', Icon: EyeIcon, one: 'view', many: 'views' },
];

/**
 * A post's likes, comments and views, each with an icon. Large numbers are
 * shortened (1.2K) with the exact number on hover; screen readers hear
 * "12 likes". Stats the post doesn't have are left out.
 *
 * @param {{ post: object, only?: Array<'likeCount' | 'commentCount' | 'views'>,
 *   size?: 'sm' | 'md', className?: string }} props
 *   only: show just these, in this order
 */
function PostStats({ post, only, size = 'sm', className = '' }) {
  const stats = only ? only.map((key) => STATS.find((s) => s.key === key)) : STATS;
  const icon = size === 'md' ? 'h-5 w-5' : 'h-4 w-4';

  return (
    <ul
      className={`flex items-center gap-4 text-gray-500 ${size === 'md' ? 'text-sm' : 'text-xs'} ${className}`}
    >
      {stats
        .filter(({ key }) => typeof post[key] === 'number')
        .map(({ key, Icon, one, many }) => {
          const value = post[key];
          const label = `${value.toLocaleString()} ${value === 1 ? one : many}`;
          return (
            <li key={key} className="inline-flex items-center gap-1" title={label}>
              <Icon className={icon} />
              <span aria-hidden="true" className="tabular-nums">
                {compact.format(value)}
              </span>
              <span className="sr-only">{label}</span>
            </li>
          );
        })}
    </ul>
  );
}

export default PostStats;
