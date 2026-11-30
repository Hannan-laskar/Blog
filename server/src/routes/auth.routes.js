import { Router } from 'express';
import { register } from '../controllers/auth.controller.js';
import { registerRules } from '../validators/auth.validators.js';
import { validate } from '../middleware/validate.js';

// Mounted at /api/auth
const router = Router();

router.post('/register', registerRules, validate, register);

export default router;
