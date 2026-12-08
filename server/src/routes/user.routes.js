import { Router } from 'express';
import { getMyBookmarks, getUserProfile, updateMe } from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { updateProfileRules } from '../validators/user.validators.js';

// Mounted at /api/users
const router = Router();

router.patch('/me', protect, updateProfileRules, validate, updateMe);
// Before '/:id', or "me" would be read as a user id
router.get('/me/bookmarks', protect, getMyBookmarks);
router.get('/:id', getUserProfile);

export default router;
