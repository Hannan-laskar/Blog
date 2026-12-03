import path from 'node:path';
import { fileURLToPath } from 'node:url';

// server/uploads/: where uploaded images are saved (git-ignored).
// Resolved from this file, so it doesn't depend on the folder the server is
// started from.
export const UPLOAD_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../uploads'
);

// The URL path the folder is served under: /uploads/<file>
export const UPLOAD_URL_PATH = '/uploads';
