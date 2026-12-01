import { Link } from 'react-router-dom';

/**
 * An author's name linking to their profile, or "Deleted user" (not a link)
 * when the account no longer exists.
 *
 * @example <AuthorLink author={post.author} className="font-medium" />
 */
function AuthorLink({ author, className = '' }) {
  if (!author) return <span className={className}>Deleted user</span>;

  return (
    <Link
      to={`/authors/${author._id}`}
      className={`text-gray-900 hover:text-brand-600 hover:underline ${className}`}
    >
      {author.name}
    </Link>
  );
}

export default AuthorLink;
