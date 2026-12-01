import { body } from 'express-validator';

const MAX_TAGS = 5;
const MAX_TAG_LENGTH = 30;
const EDITABLE_FIELDS = ['title', 'content', 'excerpt', 'coverImage', 'category', 'tags', 'status'];

/**
 * Rules for creating (all required fields required) or updating (everything
 * optional, but at least one field) a post. Each field must be the right type
 * first, so objects like { "$gt": "" } are rejected.
 */
const postRules = ({ isUpdate }) => {
  // On update every field may be left out
  const field = (name) => (isUpdate ? body(name).optional() : body(name));

  return [
    // An update with nothing to change is almost certainly a mistake
    ...(isUpdate
      ? [
          body().custom((value) => {
            if (!EDITABLE_FIELDS.some((f) => f in (value || {}))) {
              throw new Error(`Provide at least one of: ${EDITABLE_FIELDS.join(', ')}`);
            }
            return true;
          }),
        ]
      : []),

    field('title')
      .isString()
      .withMessage('Title is required')
      .bail()
      .trim()
      .isLength({ min: 5, max: 150 })
      .withMessage('Title must be 5-150 characters'),

    field('content')
      .isString()
      .withMessage('Content is required')
      .bail()
      .trim()
      .isLength({ min: 50 })
      .withMessage('Content must be at least 50 characters')
      .isLength({ max: 100_000 })
      .withMessage('Content is too long (max 100,000 characters)'),

    body('excerpt')
      .optional()
      .isString()
      .withMessage('Excerpt must be text')
      .bail()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Excerpt must be at most 300 characters'),

    // Empty string = no cover image. Otherwise only http(s) URLs, which also
    // blocks javascript: URLs
    body('coverImage')
      .optional()
      .isString()
      .withMessage('Cover image must be a URL')
      .bail()
      .trim()
      .custom((value) => value === '' || /^https?:\/\/[^\s]+$/i.test(value))
      .withMessage('Cover image must be an http(s) URL'),

    // null or "" = no category. Whether it exists is checked in the controller.
    body('category')
      .optional({ values: 'null' })
      .customSanitizer((value) => (value === '' ? null : value))
      .custom(
        (value) => value === null || (typeof value === 'string' && /^[a-f\d]{24}$/i.test(value))
      )
      .withMessage('Category must be a valid category id'),

    body('tags')
      .optional()
      .isArray()
      .withMessage('Tags must be a list')
      .bail()
      .custom((tags) => tags.every((t) => typeof t === 'string'))
      .withMessage('Each tag must be text')
      .bail()
      // Trim, lowercase, drop empties and duplicates BEFORE counting, so
      // ["React", "react "] is one tag
      .customSanitizer((tags) => [
        ...new Set(tags.map((t) => t.trim().toLowerCase()).filter(Boolean)),
      ])
      .custom((tags) => tags.length <= MAX_TAGS)
      .withMessage(`A post can have at most ${MAX_TAGS} tags`)
      .bail()
      .custom((tags) => tags.every((t) => t.length <= MAX_TAG_LENGTH))
      .withMessage(`Each tag must be at most ${MAX_TAG_LENGTH} characters`),

    body('status')
      .optional()
      .isIn(['draft', 'published'])
      .withMessage('Status must be draft or published'),
  ];
};

export const createPostRules = postRules({ isUpdate: false });
export const updatePostRules = postRules({ isUpdate: true });
