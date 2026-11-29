import { ApiError } from '../utils/ApiError.js';

// Catches any request that didn't match a route
export const notFound = (req, res, next) => {
  next(new ApiError(404, `Not found - ${req.originalUrl}`));
};
