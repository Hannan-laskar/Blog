import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  updateCategory,
} from '../controllers/category.controller.js';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createCategoryRules, updateCategoryRules } from '../validators/category.validators.js';

// Mounted at /api/categories
const router = Router();

// Anyone can read; only admins can change
router.get('/', getCategories);

const adminOnly = [protect, authorize('admin')];
router.post('/', adminOnly, createCategoryRules, validate, createCategory);
router.patch('/:id', adminOnly, updateCategoryRules, validate, updateCategory);
router.delete('/:id', adminOnly, deleteCategory);

export default router;
