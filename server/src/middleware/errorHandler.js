import multer from 'multer';
import { ApiError } from '../utils/ApiError.js';
import { MAX_IMAGE_SIZE } from './upload.js';

// Friendlier messages for Multer's error codes
const MULTER_MESSAGES = {
  LIMIT_FILE_SIZE: `Image must be ${MAX_IMAGE_SIZE / 1024 / 1024} MB or smaller`,
  LIMIT_FILE_COUNT: 'Upload one image at a time',
  LIMIT_UNEXPECTED_FILE: 'Send the image in the "image" field',
};

// Central error handler: turns any error into a consistent JSON response.
// Express recognises it as an error handler because it takes 4 arguments,
// so `next` must stay in the signature even though it's unused.
export const errorHandler = (err, req, res, next) => {
  // ApiError and http-errors (e.g. from express.json) carry a status code
  let statusCode = err.statusCode || err.status || 500;
  let message = err.message || 'Server error';

  // Invalid MongoDB ObjectId, e.g. /api/posts/not-an-id
  if (err.name === 'CastError') {
    statusCode = 404;
    message = 'Resource not found';
  }

  // Duplicate value on a unique index, e.g. an email that's already registered
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    statusCode = 409;
    message = `${field} already exists`;
  }

  // Mongoose schema validation failed
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // Bad or expired auth token
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired, please log in again';
  }

  // Upload rejected by Multer (middleware/upload.js): too big, too many
  // files, or the file sent under an unexpected field name
  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message = MULTER_MESSAGES[err.code] || err.message;
  }

  // Malformed JSON body sent to express.json()
  if (err.type === 'entity.parse.failed') {
    message = 'Invalid JSON in request body';
  }

  const isProduction = process.env.NODE_ENV === 'production';

  // Log unexpected errors; don't leak their details to clients in production
  if (statusCode >= 500) {
    console.error(err);
    if (isProduction) message = 'Server error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    // Field-level errors from validation, if any (ApiError only)
    ...(err instanceof ApiError && err.errors && { errors: err.errors }),
    ...(!isProduction && { stack: err.stack }),
  });
};
