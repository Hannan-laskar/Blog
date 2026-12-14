import { Router } from 'express';
import { getStats } from '../controllers/admin.controller.js';
import { authorize, protect } from '../middleware/auth.js';

// Mounted at /api/admin. Every route below needs a logged-in admin: the
// checks run first, for every request to /api/admin/*, so a route added
// later can't forget them. Logged out -> 401, not an admin -> 403.
const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);

export default router;
