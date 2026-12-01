import { z } from 'zod';

// Client-side rules mirror the server's (server/src/validators/post.validators.js)
// for fast feedback. The server still validates everything.

export const MAX_TAGS = 5;

export const postSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, 'Title must be 5-150 characters')
    .max(150, 'Title must be 5-150 characters'),
  // Empty = no cover. Only http(s) URLs, which also rules out javascript:
  coverImage: z
    .string()
    .trim()
    .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Cover image must be an http(s) URL'),
  // The <select> gives '' for "No category"; the API wants null
  category: z.string().transform((v) => v || null),
  tags: z.array(z.string()).max(MAX_TAGS, `A post can have at most ${MAX_TAGS} tags`),
  content: z
    .string()
    .trim()
    .min(50, 'Content must be at least 50 characters')
    .max(100_000, 'Content is too long (max 100,000 characters)'),
});

/** Form values for a new post, or for editing `post` (as returned by the API). */
export const toFormValues = (post) => ({
  title: post?.title ?? '',
  coverImage: post?.coverImage ?? '',
  // The API returns the category populated ({ _id, name, slug }) or null
  category: post?.category?._id ?? post?.category ?? '',
  tags: post?.tags ?? [],
  content: post?.content ?? '',
});
