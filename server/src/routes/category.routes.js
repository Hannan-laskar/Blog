import { Router } from 'express';
import { getCategories } from '../controllers/category.controller.js';

// Mounted at /api/categories
const router = Router();

router.get('/', getCategories);

// Admin create/update/delete arrive in 7.5

export default router;
