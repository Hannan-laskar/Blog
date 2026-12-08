import { Router } from 'express';
import {
  createPost,
  deletePost,
  getMyPosts,
  getPostBySlug,
  getPosts,
  toggleBookmark,
  toggleLike,
  updatePost,
} from '../controllers/post.controller.js';
import { postCommentRoutes } from './comment.routes.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPostRules, updatePostRules } from '../validators/post.validators.js';

// Mounted at /api/posts
const router = Router();

router.get('/', getPosts);
router.get('/me', protect, getMyPosts);
router.post('/', protect, createPostRules, validate, createPost);
router.patch('/:id', protect, updatePostRules, validate, updatePost);
router.delete('/:id', protect, deletePost);
router.post('/:id/like', protect, toggleLike);
router.post('/:id/bookmark', protect, toggleBookmark);

// /api/posts/:postId/comments
router.use('/:postId/comments', postCommentRoutes);

// Keep after any fixed paths like /me, or ":slug" would match them first
router.get('/:slug', optionalAuth, getPostBySlug);

export default router;
