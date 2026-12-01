import { body } from 'express-validator';
import { MAX_COMMENT_LENGTH } from '../models/Comment.js';

/**
 * Rules for adding or editing a comment: content is required, 1-1000
 * characters after trimming. Must be a string, so objects are rejected.
 */
export const commentRules = [
  body('content')
    .isString()
    .withMessage('Comment is required')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Comment is required')
    .bail()
    .isLength({ max: MAX_COMMENT_LENGTH })
    .withMessage(`Comment must be at most ${MAX_COMMENT_LENGTH} characters`),
];
