import crypto from 'node:crypto';
import slugify from 'slugify';
import { Post } from '../models/Post.js';
import { isOwner } from './ownership.js';

const MAX_SLUG_LENGTH = 80;
const WORDS_PER_MINUTE = 200;
const EXCERPT_LENGTH = 200;
// Fixed paths under /api/posts/ that a slug must never equal, or the post
// couldn't be opened: GET /api/posts/me is "my posts", and the client's
// /posts/new is the create page
const RESERVED_SLUGS = new Set(['me', 'new']);

// Cut text to at most `max` characters, at a word boundary when possible
const truncateAtWord = (text, max) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastSpace = cut.lastIndexOf(' ');
  // Only back up to the space if it doesn't throw away most of the text
  return (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim();
};

/**
 * "Understanding React Hooks!" -> "understanding-react-hooks"
 * Titles with nothing slugify can keep (e.g. only emoji) become "post".
 */
export const slugifyTitle = (title) => {
  const slug = slugify(String(title), { lower: true, strict: true, trim: true });
  // Cutting at a word boundary may leave a trailing "-"
  return truncateAtWord(slug.replace(/-/g, ' '), MAX_SLUG_LENGTH).replace(/ /g, '-') || 'post';
};

/**
 * A slug for `title` that no other post uses. If the plain slug is taken,
 * a short random suffix is added: "my-post" -> "my-post-4f2a".
 *
 * @param {string} title
 * @param {import('mongoose').Types.ObjectId|string} [excludeId] the post being
 *   edited, so it doesn't clash with its own current slug
 */
export const generateUniqueSlug = async (title, excludeId) => {
  const base = slugifyTitle(title);
  const isTaken = async (slug) =>
    RESERVED_SLUGS.has(slug) ||
    Boolean(await Post.exists({ slug, ...(excludeId && { _id: { $ne: excludeId } }) }));

  if (!(await isTaken(base))) return base;

  // 4 hex characters = 65,536 options; a few tries is plenty
  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `${base}-${crypto.randomBytes(2).toString('hex')}`;
    if (!(await isTaken(candidate))) return candidate;
  }
  // Practically unreachable: fall back to a longer suffix
  return `${base}-${crypto.randomBytes(6).toString('hex')}`;
};

/**
 * Markdown -> plain text: drops formatting, images, HTML tags and link URLs
 * (keeping link text). Code blocks are removed unless keepCode is true.
 */
export const stripMarkdown = (markdown = '', { keepCode = false } = {}) =>
  String(markdown)
    .replace(/```[^\n]*\n?([\s\S]*?)```/g, keepCode ? ' $1 ' : ' ') // fenced code blocks
    .replace(/`([^`]*)`/g, '$1') // inline code
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // images
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // links -> their text
    .replace(/<[^>]+>/g, ' ') // HTML tags
    .replace(/^\s{0,3}#{1,6}\s+/gm, '') // headings
    .replace(/^\s{0,3}>\s?/gm, '') // blockquotes
    .replace(/^\s*([-*+]|\d+\.)\s+/gm, '') // list markers
    .replace(/^\s*([-*_]\s*){3,}$/gm, ' ') // horizontal rules
    // bold, italic, strikethrough: only when the markers sit at word edges,
    // so snake_case_names and 2*3*4 are left alone
    .replace(/(^|[^\w*~])(\*\*\*|___|\*\*|__|\*|_|~~)(?=\S)(.*?\S)\2(?=[^\w*~]|$)/gm, '$1$3')
    .replace(/\s+/g, ' ')
    .trim();

/** A plain-text summary of the content for post cards, about 200 characters. */
export const makeExcerpt = (content, maxLength = EXCERPT_LENGTH) => {
  const text = stripMarkdown(content);
  if (text.length <= maxLength) return text;
  // Remove trailing punctuation before adding the ellipsis
  return `${truncateAtWord(text, maxLength).replace(/[\s.,;:!?-]+$/, '')}…`;
};

/** Estimated minutes to read, at 200 words per minute (minimum 1). */
export const calcReadingTime = (content) => {
  const text = stripMarkdown(content, { keepCode: true });
  const words = text ? text.split(' ').length : 0;
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE));
};

/**
 * Whether `user` may see `post` even when it isn't published: its author or
 * an admin.
 */
export const canSeeDraft = (post, user) => user?.role === 'admin' || isOwner(post, user);

/**
 * A post as the API sends it: `likeCount` instead of the `likes` array (the
 * ids of everyone who liked it stay private), plus `isLiked` and
 * `isBookmarked` for `user` when given (null for a guest gives false).
 * Accepts a lean object or a document.
 *
 * @example res.json({ success: true, data: toPostResponse(post, req.user) });
 */
export const toPostResponse = (post, user) => {
  const obj = typeof post.toObject === 'function' ? post.toObject({ versionKey: false }) : post;
  const { likes = [], ...rest } = obj;
  return {
    ...rest,
    likeCount: likes.length,
    ...(user !== undefined && {
      isLiked: Boolean(user) && likes.some((id) => id.equals(user._id)),
      isBookmarked: Boolean(user?.bookmarks?.some((id) => id.equals(obj._id))),
    }),
  };
};
