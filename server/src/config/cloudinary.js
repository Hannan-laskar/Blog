import { v2 as cloudinary } from 'cloudinary';

// Uploaded images go to this folder in the Cloudinary media library
const FOLDER = 'mern-blog';

/**
 * Whether the three Cloudinary keys are set in .env. Without them, uploads
 * are saved to server/uploads/ instead (see upload.controller.js).
 * Read on each call, so tests and a restarted server see the current env.
 */
export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  );

/**
 * Uploads an image buffer to Cloudinary and resolves with the upload result
 * (`secure_url` is its https URL).
 *
 * Cloudinary stores a smaller copy: at most 1600px wide (never enlarged) at
 * an automatic quality, which keeps big phone photos fast to load.
 */
export const uploadImageBuffer = (buffer) => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });

  return new Promise((resolve, reject) => {
    // upload_stream takes the file as a stream, so the buffer from Multer
    // goes straight up without being written to disk first
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: FOLDER,
        resource_type: 'image',
        // A second check on Cloudinary's side, after our own
        allowed_formats: ['jpg', 'png', 'webp'],
        transformation: [{ width: 1600, crop: 'limit', quality: 'auto' }],
      },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    stream.end(buffer);
  });
};
