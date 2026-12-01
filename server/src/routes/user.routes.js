import { Router } from 'express';
import { getUserProfile } from '../controllers/user.controller.js';

// Mounted at /api/users
const router = Router();

router.get('/:id', getUserProfile);

export default router;
