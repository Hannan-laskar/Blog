import { z } from 'zod';

// Client-side rules mirror the server's (server/src/validators/user.validators.js
// and auth.validators.js) for fast feedback. The server still checks everything.

export const MAX_BIO_LENGTH = 300;

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be 2-50 characters')
    .max(50, 'Name must be 2-50 characters'),
  bio: z.string().trim().max(MAX_BIO_LENGTH, `Bio must be at most ${MAX_BIO_LENGTH} characters`),
  // Empty = no avatar (initials are shown)
  avatar: z
    .string()
    .trim()
    .max(500, 'Avatar URL is too long')
    .refine((v) => v === '' || /^https?:\/\/\S+$/i.test(v), 'Avatar must be an http(s) URL'),
});

/** The form's starting values for `user` */
export const toProfileValues = (user) => ({
  name: user?.name ?? '',
  bio: user?.bio ?? '',
  avatar: user?.avatar ?? '',
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be 8-72 characters')
      .max(72, 'Password must be 8-72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((d) => !d.currentPassword || d.newPassword !== d.currentPassword, {
    message: 'New password must be different from the current one',
    path: ['newPassword'],
  });
