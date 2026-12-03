import { Router } from 'express';
import { uploadImage } from '../controllers/upload.controller.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

// Mounted at /api/uploads
const router = Router();

// protect first, so files from logged-out users are never read
router.post('/image', protect, upload.single('image'), uploadImage);

export default router;
