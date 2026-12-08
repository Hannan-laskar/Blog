import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import Avatar from '../../components/ui/Avatar.jsx';
import AuthorLink from '../users/AuthorLink.jsx';
import Highlight from '../../components/ui/Highlight.jsx';
import { HeartIcon } from './LikeButton.jsx';

// Shown when a post has no cover image
function CoverPlaceholder() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-brand-50 to-brand-100">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="h-10 w-10 text-brand-200"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
        />
      </svg>
    </div>
  );
}

/**
 * A post in a list: cover, category, title, excerpt, author, date and
 * reading time. The title links to the post; the cover links there too but is
 * hidden from keyboard and screen readers so the link isn't announced twice.
 */
function PostCard({ post, highlight = [] }) {
  const url = `/posts/${post.slug}`;
  // Drafts (in the dashboard) have no publish date yet
  const date = post.publishedAt ?? post.createdAt;

  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <Link to={url} tabIndex={-1} aria-hidden="true" className="block aspect-video bg-gray-100">
        {post.coverImage ? (
          <img src={post.coverImage} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <CoverPlaceholder />
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        {post.category && (
          <Link
            to={`/category/${post.category.slug}`}
            className="mb-2 self-start rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700 hover:bg-brand-100 hover:text-brand-800"
          >
            {post.category.name}
          </Link>
        )}

        <h2 className="text-lg leading-snug">
          <Link to={url} className="text-gray-900 hover:text-brand-600">
            <Highlight text={post.title} terms={highlight} />
          </Link>
        </h2>

        {post.excerpt && <p className="mt-2 line-clamp-3 text-sm text-gray-600">{post.excerpt}</p>}

        {/* mt-auto keeps the footer at the bottom when cards in a row differ in height */}
        <div className="mt-auto flex items-center gap-3 pt-4 text-sm text-gray-500">
          <Avatar user={post.author} />
          <div className="min-w-0">
            <p className="truncate">
              <AuthorLink author={post.author} className="font-medium" />
            </p>
            <p>
              {date && <time dateTime={date}>{format(new Date(date), 'MMM d, yyyy')}</time>}
              {date && ' · '}
              {post.readingTime} min read
            </p>
          </div>
          {typeof post.likeCount === 'number' && (
            <span className="ml-auto inline-flex shrink-0 items-center gap-1" title="Likes">
              <HeartIcon className="h-4 w-4" />
              <span className="tabular-nums">{post.likeCount}</span>
              <span className="sr-only">{post.likeCount === 1 ? 'like' : 'likes'}</span>
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

export default PostCard;
