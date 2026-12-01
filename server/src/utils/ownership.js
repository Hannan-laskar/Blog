import { ApiError } from './ApiError.js';

/**
 * Whether `user` wrote `doc` (a post or comment). Works with `doc.author`
 * populated or as a plain id, and with a deleted author (null).
 */
export const isOwner = (doc, user) => {
  if (!user) return false;
  const authorId = doc.author?._id ?? doc.author;
  return Boolean(authorId?.equals(user._id));
};

/**
 * Throws a 403 unless `user` wrote `doc`, or is an admin when `allowAdmin`.
 * The message reads "You can only <action> your own <resource>".
 *
 * @example checkOwnership(post, req.user, { action: 'edit', resource: 'posts' });
 * @example checkOwnership(comment, req.user, { action: 'edit', resource: 'comments', allowAdmin: false });
 */
export const checkOwnership = (doc, user, { action, resource, allowAdmin = true }) => {
  if (isOwner(doc, user) || (allowAdmin && user?.role === 'admin')) return;
  throw new ApiError(403, `You can only ${action} your own ${resource}`);
};
