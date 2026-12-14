import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

const MAX_TAGS = 5;
const MAX_TAG_LENGTH = 30;

const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [150, 'Title must be at most 150 characters'],
    },
    // URL-friendly title, unique across all posts: /posts/my-first-post
    // Generated from the title by the post helpers (3.4)
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    // Short summary for post cards; generated from content if not given
    excerpt: {
      type: String,
      trim: true,
      maxlength: [300, 'Excerpt must be at most 300 characters'],
      default: '',
    },
    // Markdown
    content: {
      type: String,
      required: [true, 'Content is required'],
    },
    coverImage: { type: String, trim: true, default: '' },

    // Always set when a post is created. null once the author's account is
    // deleted: the post stays, shown as by "Deleted user"
    author: { type: ObjectId, ref: 'User', default: null },
    category: { type: ObjectId, ref: 'Category', default: null },

    tags: {
      type: [{ type: String, lowercase: true, trim: true }],
      default: [],
      validate: [
        {
          validator: (tags) => tags.length <= MAX_TAGS,
          message: `A post can have at most ${MAX_TAGS} tags`,
        },
        {
          validator: (tags) => tags.every((t) => t.length > 0 && t.length <= MAX_TAG_LENGTH),
          message: `Each tag must be 1-${MAX_TAG_LENGTH} characters`,
        },
      ],
    },

    status: {
      type: String,
      enum: { values: ['draft', 'published'], message: 'Status must be draft or published' },
      default: 'draft',
    },
    // Set the first time the post is published (3.6 / 3.10)
    publishedAt: { type: Date, default: null },

    // Minutes, from the word count (3.4)
    readingTime: { type: Number, default: 1, min: 1 },

    // Engagement (Phase 4 and 6). commentCount is a stored copy of the number
    // of comments, so lists don't need to count them on every request.
    likes: [{ type: ObjectId, ref: 'User' }],
    views: { type: Number, default: 0, min: 0 },
    commentCount: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
    toJSON: {
      // A safety net: controllers send toPostResponse(), but a post sent any
      // other way still never shows who liked it, only how many
      transform(doc, ret) {
        delete ret.__v;
        if (Array.isArray(ret.likes)) {
          ret.likeCount = ret.likes.length;
          delete ret.likes;
        }
        return ret;
      },
    },
  }
);

// Indexes for the common queries:
// home feed: published posts, newest first
postSchema.index({ status: 1, publishedAt: -1 });
// "Popular" tab and widget: most viewed first
postSchema.index({ status: 1, views: -1, publishedAt: -1 });
// an author's posts (dashboard, profile)
postSchema.index({ author: 1, createdAt: -1 });
// filter by tag or category
postSchema.index({ tags: 1 });
postSchema.index({ category: 1 });
// search (?search=): words in the title count most, then tags, then content.
// A collection can have only one text index, so it covers all three fields.
// English stemming, so "react" also finds "reacting".
postSchema.index(
  { title: 'text', tags: 'text', content: 'text' },
  {
    name: 'post_text_search',
    weights: { title: 10, tags: 5, content: 1 },
    default_language: 'english',
  }
);

export const Post = mongoose.model('Post', postSchema);
