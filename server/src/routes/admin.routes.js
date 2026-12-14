import { Router } from 'express';
import { authorize, protect } from '../middleware/auth.js';

// Mounted at /api/admin. Every route below needs a logged-in admin: the
// checks run first, for every request to /api/admin/*, so a route added
// later can't forget them. Logged out -> 401, not an admin -> 403.
const router = Router();

router.use(protect, authorize('admin'));

// Admin routes are added here in the next steps (stats, users, moderation)

export default router;
