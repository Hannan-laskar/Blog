import { body } from 'express-validator';

export const PROFILE_FIELDS = ['name', 'bio', 'avatar'];

/**
 * Rules for PATCH /api/users/me: every field optional, but at least one.
 * Each must be a string first, so objects like { "$gt": "" } are rejected.
 */
export const updateProfileRules = [
  // An update with nothing to change is almost certainly a mistake
  body().custom((value) => {
    if (!PROFILE_FIELDS.some((f) => f in (value || {}))) {
      throw new Error(`Provide at least one of: ${PROFILE_FIELDS.join(', ')}`);
    }
    return true;
  }),

  body('name')
    .optional()
    .isString()
    .withMessage('Name must be text')
    .bail()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be 2-50 characters'),

  body('bio')
    .optional()
    .isString()
    .withMessage('Bio must be text')
    .bail()
    .trim()
    .isLength({ max: 300 })
    .withMessage('Bio must be at most 300 characters'),

  // Empty string = no avatar (initials are shown). Otherwise only http(s)
  // URLs, which also blocks javascript: URLs
  body('avatar')
    .optional()
    .isString()
    .withMessage('Avatar must be a URL')
    .bail()
    .trim()
    .custom((value) => value === '' || /^https?:\/\/[^\s]+$/i.test(value))
    .withMessage('Avatar must be an http(s) URL')
    .bail()
    .isLength({ max: 500 })
    .withMessage('Avatar URL is too long'),
];

export const ROLES = ['user', 'author', 'admin'];

// PATCH /api/admin/users/:id/role: { role }
export const roleRules = [
  body('role')
    .isIn(ROLES)
    .withMessage(`Role must be one of: ${ROLES.join(', ')}`),
];

// PATCH /api/admin/users/:id/status: { isActive } (false bans, true unbans).
// An explicit value rather than a toggle, so sending it twice is harmless.
export const statusRules = [
  body('isActive')
    .custom((value) => typeof value === 'boolean')
    .withMessage('isActive must be true or false'),
];
