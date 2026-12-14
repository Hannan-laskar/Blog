import { Router } from 'express';
import {
  deleteUser,
  getStats,
  getUsers,
  updateUserRole,
  updateUserStatus,
} from '../controllers/admin.controller.js';
import { validate } from '../middleware/validate.js';
import { roleRules, statusRules } from '../validators/user.validators.js';
import { authorize, protect } from '../middleware/auth.js';

// Mounted at /api/admin. Every route below needs a logged-in admin: the
// checks run first, for every request to /api/admin/*, so a route added
// later can't forget them. Logged out -> 401, not an admin -> 403.
const router = Router();

router.use(protect, authorize('admin'));

router.get('/stats', getStats);

router.get('/users', getUsers);
router.patch('/users/:id/role', roleRules, validate, updateUserRole);
router.patch('/users/:id/status', statusRules, validate, updateUserStatus);
router.delete('/users/:id', deleteUser);

export default router;
