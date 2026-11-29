import { Router } from 'express';

// All API routes are mounted under /api in app.js
const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Feature routers, added as each phase is built:
// router.use('/auth', authRoutes);             // Phase 2
// router.use('/posts', postRoutes);            // Phase 3
// router.use('/categories', categoryRoutes);   // Phase 3
// router.use('/comments', commentRoutes);      // Phase 4
// router.use('/users', userRoutes);            // Phase 4
// router.use('/uploads', uploadRoutes);        // Phase 5
// router.use('/admin', adminRoutes);           // Phase 7

export default router;
