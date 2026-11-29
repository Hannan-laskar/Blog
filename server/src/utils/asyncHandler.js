/**
 * Wraps an async route handler so a rejected promise is passed to next(),
 * which sends it to the central error handler.
 *
 * Express 5 already does this for async handlers, so this is optional here,
 * but it keeps the error flow explicit and is required on Express 4.
 *
 * @example router.get('/', asyncHandler(async (req, res) => { ... }));
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
