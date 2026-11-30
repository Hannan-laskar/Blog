import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

/**
 * Runs after a list of express-validator rules. If any rule failed, stops the
 * request with a 400 and a list of { field, message } (first error per field).
 *
 * @example router.post('/register', registerRules, validate, register);
 */
export const validate = (req, res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = result
    .array({ onlyFirstError: true })
    .map((e) => ({ field: e.path, message: e.msg }));

  next(new ApiError(400, 'Validation failed', errors));
};
