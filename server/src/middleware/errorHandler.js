import { ApiError } from '../utils/ApiError.js';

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
