import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { isCloudinaryConfigured, uploadImageBuffer } from '../config/cloudinary.js';
import { UPLOAD_DIR, UPLOAD_URL_PATH } from '../config/uploads.js';
import { ApiError } from '../utils/ApiError.js';
import { detectImageType } from '../utils/imageType.js';

// Cloudinary: returns the image's https URL
const saveToCloudinary = async (buffer) => {
  try {
    const result = await uploadImageBuffer(buffer);
    return result.secure_url;
  } catch (err) {
    // Cloudinary down, wrong keys, ...: our side is fine, theirs isn't
    console.error('Cloudinary upload failed:', err.message ?? err);
    throw new ApiError(502, 'Image upload failed, please try again');
  }
};

// Local fallback (no Cloudinary keys): saves to server/uploads/
const saveLocally = async (req, buffer, ext) => {
  // A random name, never the user's: no path tricks (../), no clashes, and
  // the extension always matches the real content
  const filename = `${crypto.randomUUID()}${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, filename), buffer);

  // An absolute URL, since post covers and avatars must be http(s) URLs.
  // In development the request comes through the Vite proxy, so the host is
  // the app's (localhost:5173), which also proxies /uploads.
  return `${req.protocol}://${req.get('host')}${UPLOAD_URL_PATH}/${filename}`;
};

// POST /api/uploads/image (protect, upload.single('image'))
// Stores the image on Cloudinary (or locally without Cloudinary keys) and
// returns its URL.
export const uploadImage = async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Validation failed', [
      { field: 'image', message: 'Choose an image to upload' },
    ]);
  }

  // The upload middleware checked the type the client *claimed*; check the
  // bytes, so a script renamed to .png is still rejected
  const image = detectImageType(req.file.buffer);
  if (!image) {
    throw new ApiError(400, 'Only JPEG, PNG and WebP images are allowed');
  }

  const url = isCloudinaryConfigured()
    ? await saveToCloudinary(req.file.buffer)
    : await saveLocally(req, req.file.buffer, image.ext);

  res.status(201).json({ success: true, data: { url } });
};
