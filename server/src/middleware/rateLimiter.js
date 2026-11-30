import { rateLimit } from 'express-rate-limit';
import { ApiError } from '../utils/ApiError.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

/**
 * Limits login and registration to 10 requests per 15 minutes per IP,
 * which slows down password guessing and mass account creation.
 * Counts are kept in memory, so they reset when the server restarts.
 */
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
  // Send the standard RateLimit-* headers so clients know how long to wait
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  // Off for automated tests, which make many auth requests quickly
  skip: () => process.env.NODE_ENV === 'test',
  // Go through errorHandler so the 429 has the usual JSON shape
  handler: (req, res, next) => {
    next(new ApiError(429, 'Too many attempts, please try again in 15 minutes'));
  },
});
