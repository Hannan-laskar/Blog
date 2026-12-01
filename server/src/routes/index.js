import { Router } from 'express';
import authRoutes from './auth.routes.js';
import categoryRoutes from './category.routes.js';
import commentRoutes from './comment.routes.js';
import postRoutes from './post.routes.js';

// All API routes are mounted under /api in app.js
const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

router.use('/auth', authRoutes);
router.use('/categories', categoryRoutes);
router.use('/posts', postRoutes);
router.use('/comments', commentRoutes);

// Feature routers, added as each phase is built:
// router.use('/users', userRoutes);            // Phase 4
// router.use('/uploads', uploadRoutes);        // Phase 5
// router.use('/admin', adminRoutes);           // Phase 7

export default router;
