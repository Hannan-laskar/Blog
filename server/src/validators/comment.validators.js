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

// Adding a comment: the content, and optionally the comment it replies to
export const createCommentRules = [
  ...commentRules,
  body('parentComment')
    .optional({ values: 'null' })
    .custom((value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value))
    .withMessage('parentComment must be a comment id'),
];
