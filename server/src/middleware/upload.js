import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';

export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/**
 * Accepts one image upload, kept in memory as req.file.buffer (never written
 * to disk by Multer), so the controller decides where it goes: a local
 * folder or Cloudinary.
 *
 * - Only JPEG, PNG and WebP, by the type the browser reports: anything else
 *   is a 400. (That type comes from the client, so the controller should also
 *   check the file's actual bytes before saving it.)
 * - At most 2 MB and one file: larger files are a 400 (see errorHandler).
 *
 * @example router.post('/image', protect, upload.single('image'), uploadImage);
 */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
    // Only the file is expected; a few small text fields at most
    fields: 5,
    fieldSize: 1024,
  },
  fileFilter: (req, file, cb) => {
    if (IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, 'Only JPEG, PNG and WebP images are allowed'));
  },
});
