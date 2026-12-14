import { body } from 'express-validator';
import slugify from 'slugify';

export const CATEGORY_FIELDS = ['name', 'description'];

/**
 * Rules for creating (name required) or updating (each field optional, but
 * at least one) a category. Each field must be a string first, so objects
 * like { "$gt": "" } are rejected.
 */
const categoryRules = ({ isUpdate }) => [
  ...(isUpdate
    ? [
        body().custom((value) => {
          if (!CATEGORY_FIELDS.some((f) => f in (value || {}))) {
            throw new Error(`Provide at least one of: ${CATEGORY_FIELDS.join(', ')}`);
          }
          return true;
        }),
      ]
    : []),

  (isUpdate ? body('name').optional() : body('name'))
    .isString()
    .withMessage('Name is required')
    .bail()
    .trim()
    .isLength({ min: 2, max: 30 })
    .withMessage('Name must be 2-30 characters')
    .bail()
    // The URL slug is made from the name: it needs letters or digits
    .custom((name) => slugify(name, { lower: true, strict: true }) !== '')
    .withMessage('Name must contain letters or numbers'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Description must be at most 200 characters'),
];

export const createCategoryRules = categoryRules({ isUpdate: false });
export const updateCategoryRules = categoryRules({ isUpdate: true });
