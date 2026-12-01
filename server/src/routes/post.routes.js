import { Router } from 'express';
import { createPost } from '../controllers/post.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createPostRules } from '../validators/post.validators.js';

// Mounted at /api/posts
const router = Router();

router.post('/', protect, createPostRules, validate, createPost);

export default router;
