import mongoose from 'mongoose';

const { ObjectId } = mongoose.Schema.Types;

export const MAX_COMMENT_LENGTH = 1000;

const commentSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      required: [true, 'Comment is required'],
      trim: true,
      maxlength: [MAX_COMMENT_LENGTH, `Comment must be at most ${MAX_COMMENT_LENGTH} characters`],
    },
    post: { type: ObjectId, ref: 'Post', required: true },
    // Always set when a comment is created; null once the author's account
    // is deleted (the comment stays, shown as by "Deleted user")
    author: { type: ObjectId, ref: 'User', default: null },
    // The comment this one replies to; null for a top-level comment. Only one
    // level: a reply's parent is always a top-level comment.
    parentComment: { type: ObjectId, ref: 'Comment', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// A post's comments, newest first (the comment list under each post)
commentSchema.index({ post: 1, createdAt: -1 });
// The replies to a page of comments, oldest first
commentSchema.index({ parentComment: 1, createdAt: 1 });

export const Comment = mongoose.model('Comment', commentSchema);
