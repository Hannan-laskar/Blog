import { body } from 'express-validator';

// Each field must be a string first: otherwise an object such as
// { "$gt": "" } would be stringified and could slip past the other checks
// (a NoSQL injection attempt). .bail() stops at the first failed check.

const email = () =>
  body('email')
    .isString()
    .withMessage('Email is required')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isEmail()
    .withMessage('Email is invalid')
    .bail()
    .toLowerCase();

// bcrypt only uses the first 72 bytes, so longer passwords are rejected
// rather than silently truncated
const newPassword = (field) =>
  body(field)
    .isString()
    .withMessage('Password is required')
    .bail()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be 8-72 characters');

export const registerRules = [
  body('name')
    .isString()
    .withMessage('Name is required')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be 2-50 characters'),

  email(),

  newPassword('password'),
];

export const loginRules = [
  email(),

  // Only check presence at login: length rules belong to registration, and
  // revealing them here wouldn't help a real user
  body('password')
    .isString()
    .withMessage('Password is required')
    .bail()
    .notEmpty()
    .withMessage('Password is required'),
];

export const changePasswordRules = [
  body('currentPassword')
    .isString()
    .withMessage('Current password is required')
    .bail()
    .notEmpty()
    .withMessage('Current password is required'),

  newPassword('newPassword')
    .bail()
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage('New password must be different from the current one'),
];
