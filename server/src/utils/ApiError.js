/**
 * An error with an HTTP status code.
 * Throw it from any route or middleware and the central error handler
 * turns it into a JSON response with that status.
 *
 * @example throw new ApiError(404, 'Post not found');
 */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}
