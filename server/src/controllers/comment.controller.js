import { Comment } from '../models/Comment.js';
import { Post } from '../models/Post.js';
import { ApiError } from '../utils/ApiError.js';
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
// Newest first, _id breaking ties so no comment appears on two pages
export const getComments = async (req, res) => {
  const post = await findVisiblePost(req);
  const pageInfo = getPagination(req.query);
  const filter = { post: post._id };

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

  res.json({ success: true, data: comments, pagination: paginationInfo(pageInfo, total) });
};

// POST /api/posts/:postId/comments (protect)
export const createComment = async (req, res) => {
  const post = await findVisiblePost(req);
  // Even the author can't comment on their own draft: comments are for readers
  if (post.status !== 'published') {
    throw new ApiError(400, 'You can only comment on published posts');
  }

  const comment = await Comment.create({
    content: req.body.content,
    post: post._id,
    author: req.user._id,
  });
  await Post.updateOne({ _id: post._id }, { $inc: { commentCount: 1 } });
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

  const isOwner = comment.author.equals(req.user._id);
  const isAdmin = adminAllowed && req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, `You can only ${action} your own comments`);
  }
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
  if (deletedCount) {
    // The filter keeps the count from going below 0 (updateOne skips the
    // schema's min validator)
    await Post.updateOne(
      { _id: comment.post, commentCount: { $gt: 0 } },
      { $inc: { commentCount: -1 } }
    );
  }

  res.json({ success: true, message: 'Comment deleted' });
};
