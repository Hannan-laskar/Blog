import { api } from './axios.js';

/** The types and size the server accepts (server/src/middleware/upload.js) */
export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE = 2 * 1024 * 1024; // 2 MB

/** Why `file` can't be uploaded, or null if it's fine (the server checks again) */
export const checkImageFile = (file) => {
  if (!IMAGE_TYPES.includes(file.type)) return 'Choose a JPEG, PNG or WebP image';
  if (file.size > MAX_IMAGE_SIZE) {
    return `Image must be ${MAX_IMAGE_SIZE / 1024 / 1024} MB or smaller`;
  }
  return null;
};

/**
 * Uploads an image and resolves with its URL.
 *
 * @param {File} file
 * @param {{ onProgress?: (percent: number) => void, signal?: AbortSignal }} [options]
 *   onProgress gets 0-100 while the file is sent; signal cancels the upload.
 * @returns {Promise<string>}
 */
export const uploadImage = async (file, { onProgress, signal } = {}) => {
  const formData = new FormData();
  formData.append('image', file);

  // No Content-Type header: axios sets multipart/form-data with the boundary
  const res = await api.post('/uploads/image', formData, {
    signal,
    onUploadProgress: (e) => {
      if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
    },
  });
  return res.data.data.url;
};
