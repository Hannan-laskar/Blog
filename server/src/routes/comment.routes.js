import { Router } from 'express';
import {
  createComment,
  deleteComment,
  getComments,
  updateComment,
} from '../controllers/comment.controller.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { commentRules, createCommentRules } from '../validators/comment.validators.js';

// Mounted at /api/posts/:postId/comments (in post.routes.js). mergeParams
// gives these handlers req.params.postId from the parent router.
export const postCommentRoutes = Router({ mergeParams: true });

// optionalAuth, so a post's author can still see comments on it after
// unpublishing it
postCommentRoutes.get('/', optionalAuth, getComments);
postCommentRoutes.post('/', protect, createCommentRules, validate, createComment);

// Mounted at /api/comments
const router = Router();

router.patch('/:id', protect, commentRules, validate, updateComment);
router.delete('/:id', protect, deleteComment);

export default router;
