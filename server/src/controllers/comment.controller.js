import { Comment } from '../models/Comment.js';
import { Post } from '../models/Post.js';
import { ApiError } from '../utils/ApiError.js';
import { checkOwnership } from '../utils/ownership.js';
import { getPagination, paginationInfo } from '../utils/pagination.js';
import { canSeeDraft } from '../utils/postHelpers.js';

// What a comment response shows about its author
const AUTHOR_FIELDS = 'name avatar';

/**
 * Loads the post in req.params.postId, or 404. A draft gets the same 404 as a
 * missing post unless the user may see it, so others can't tell it exists.
 * An invalid id is a CastError, which errorHandler also turns into a 404.
 */
const findVisiblePost = async (req) => {
  const post = await Post.findById(req.params.postId).select('status author').lean();
  if (!post || (post.status !== 'published' && !canSeeDraft(post, req.user))) {
    throw new ApiError(404, 'Post not found');
  }
  return post;
};

// GET /api/posts/:postId/comments?page=&limit= (optionalAuth)
// Top-level comments, newest first (_id breaking ties so none appears on two
// pages), each with its `replies`, oldest first so they read as a
// conversation. Pagination counts top-level comments only.
export const getComments = async (req, res) => {
  const post = await findVisiblePost(req);
  const pageInfo = getPagination(req.query);
  // Comments saved before replies existed have no parentComment at all;
  // null matches those too
  const filter = { post: post._id, parentComment: null };

  const [comments, total] = await Promise.all([
    Comment.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(pageInfo.skip)
      .limit(pageInfo.limit)
      .select('-__v')
      .populate('author', AUTHOR_FIELDS)
      .lean(),
    Comment.countDocuments(filter),
  ]);

  // All replies to this page's comments in one query, then grouped
  const replies = await Comment.find({ parentComment: { $in: comments.map((c) => c._id) } })
    .sort({ createdAt: 1, _id: 1 })
    .select('-__v')
    .populate('author', AUTHOR_FIELDS)
    .lean();
  const repliesByParent = new Map();
  for (const reply of replies) {
    const key = String(reply.parentComment);
    repliesByParent.set(key, [...(repliesByParent.get(key) ?? []), reply]);
  }

  res.json({
    success: true,
    data: comments.map((c) => ({ ...c, replies: repliesByParent.get(String(c._id)) ?? [] })),
    pagination: paginationInfo(pageInfo, total),
  });
};

/**
 * The comment a new reply answers: it must exist, be on the same post, and
 * be a top-level comment (replies go one level deep). 400 otherwise.
 */
const findParentComment = async (parentId, postId) => {
  const parent = await Comment.findById(parentId).select('post parentComment').lean();
  const fail = (message) =>
    new ApiError(400, 'Validation failed', [{ field: 'parentComment', message }]);

  if (!parent) throw fail('The comment you are replying to no longer exists');
  if (!parent.post.equals(postId)) throw fail('That comment is on a different post');
  if (parent.parentComment) throw fail('You can only reply to top-level comments');
  return parent;
};

// POST /api/posts/:postId/comments (protect)
// { content, parentComment? }: a comment, or a reply to one
export const createComment = async (req, res) => {
  const post = await findVisiblePost(req);
  // Even the author can't comment on their own draft: comments are for readers
  if (post.status !== 'published') {
    throw new ApiError(400, 'You can only comment on published posts');
  }

  const parent = req.body.parentComment
    ? await findParentComment(req.body.parentComment, post._id)
    : null;

  const comment = await Comment.create({
    content: req.body.content,
    post: post._id,
    author: req.user._id,
    parentComment: parent?._id ?? null,
  });
  // commentCount counts replies too: it's every comment on the post.
  // timestamps: false: a new comment isn't an edit of the post
  await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } }, { timestamps: false });
  await comment.populate('author', AUTHOR_FIELDS);

  res.status(201).json({ success: true, data: comment });
};

/**
 * Loads the comment in req.params.id: 404 if it doesn't exist, 403 unless
 * the logged-in user wrote it (or is an admin, when `adminAllowed`).
 */
const findCommentToChange = async (req, { action, adminAllowed }) => {
  const comment = await Comment.findById(req.params.id);
  if (!comment) throw new ApiError(404, 'Comment not found');

  checkOwnership(comment, req.user, { action, resource: 'comments', allowAdmin: adminAllowed });
  return comment;
};

// PATCH /api/comments/:id (protect, owner only)
// Admins can delete a comment but not put words in someone's mouth
export const updateComment = async (req, res) => {
  const comment = await findCommentToChange(req, { action: 'edit', adminAllowed: false });

  comment.content = req.body.content;
  await comment.save();
  await comment.populate('author', AUTHOR_FIELDS);

  res.json({ success: true, data: comment });
};

// DELETE /api/comments/:id (protect, owner or admin)
export const deleteComment = async (req, res) => {
  const comment = await findCommentToChange(req, { action: 'delete', adminAllowed: true });

  // deleteOne's result says whether this request removed it, so two deletes
  // racing each other only lower the count once
  const { deletedCount } = await Comment.deleteOne({ _id: comment._id });
  if (!deletedCount) throw new ApiError(404, 'Comment not found');

  // A top-level comment takes its replies with it
  const { deletedCount: repliesDeleted } = comment.parentComment
    ? { deletedCount: 0 }
    : await Comment.deleteMany({ parentComment: comment._id });

  // Lower the count by what was actually removed, never below 0 (a pipeline
  // update, since $inc can't clamp; updateOne skips the schema's min check)
  const removed = 1 + repliesDeleted;
  await Post.updateOne(
    { _id: comment.post },
    [{ $set: { commentCount: { $max: [0, { $subtract: ['$commentCount', removed] }] } } }],
    // timestamps: false: not an edit of the post
    { updatePipeline: true, timestamps: false }
  );

  res.json({ success: true, message: 'Comment deleted' });
};
