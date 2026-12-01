import { Router } from 'express';
import { register, login, getMe, logout, changePassword } from '../controllers/auth.controller.js';
import { registerRules, loginRules, changePasswordRules } from '../validators/auth.validators.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

// Mounted at /api/auth
const router = Router();

// authLimiter runs first, so even invalid requests count towards the limit
router.post('/register', authLimiter, registerRules, validate, register);
router.post('/login', authLimiter, loginRules, validate, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
// Rate limited too: it checks a password, so it could be used for guessing
router.patch(
  '/change-password',
  authLimiter,
  protect,
  changePasswordRules,
  validate,
  changePassword
);

export default router;
