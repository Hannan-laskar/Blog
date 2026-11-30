import { z } from 'zod';

// Client-side rules mirror the server's (server/src/validators/auth.validators.js)
// so most mistakes are caught before a request is sent. The server still
// validates everything; these are for fast feedback only.

const email = z.string().trim().min(1, 'Email is required').pipe(z.email('Email is invalid'));

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be 2-50 characters')
      .max(50, 'Name must be 2-50 characters'),
    email,
    password: z
      .string()
      .min(8, 'Password must be 8-72 characters')
      .max(72, 'Password must be 8-72 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  // Cross-field rule: report the mismatch on the confirm field
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});
