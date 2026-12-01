import { Router } from 'express';
import { createPost, getMyPosts, getPostBySlug, getPosts } from '../controllers/post.controller.js';
import { optionalAuth, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPostRules } from '../validators/post.validators.js';

// Mounted at /api/posts
const router = Router();

router.get('/', getPosts);
router.get('/me', protect, getMyPosts);
router.post('/', protect, createPostRules, validate, createPost);

// Keep after any fixed paths like /me, or ":slug" would match them first
router.get('/:slug', optionalAuth, getPostBySlug);

export default router;
