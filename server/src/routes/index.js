import { Router } from 'express';
import authRoutes from './auth.routes.js';
import categoryRoutes from './category.routes.js';
import commentRoutes from './comment.routes.js';
import postRoutes from './post.routes.js';
import uploadRoutes from './upload.routes.js';
import userRoutes from './user.routes.js';

// All API routes are mounted under /api in app.js
const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);
router.use('/users', userRoutes);
router.use('/uploads', uploadRoutes);

// Feature routers, added as each phase is built:
// router.use('/admin', adminRoutes);           // Phase 7

export default router;
