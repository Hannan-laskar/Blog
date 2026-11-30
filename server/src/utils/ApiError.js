/**
 * An error with an HTTP status code.
 * Throw it from any route or middleware and the central error handler
 * turns it into a JSON response with that status.
 *
 * `errors` is an optional list of field errors, e.g. from validation:
 * [{ field: 'email', message: 'Email is invalid' }]
 *
 * @example throw new ApiError(404, 'Post not found');
 */
export class ApiError extends Error {
  constructor(statusCode, message, errors) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    if (errors) this.errors = errors;
  }
}
