import { Router } from 'express';
import { register, login, getMe, logout } from '../controllers/auth.controller.js';
import { registerRules, loginRules } from '../validators/auth.validators.js';
import { validate } from '../middleware/validate.js';
import { protect } from '../middleware/auth.js';

// Mounted at /api/auth
const router = Router();

router.post('/register', registerRules, validate, register);
router.post('/login', loginRules, validate, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);

export default router;
