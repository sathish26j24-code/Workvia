import { z } from 'zod';

const emailField = z.string().trim().email('Valid email address is required').toLowerCase();
const codeField = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Verification code must be 6 digits');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: emailField,
  phone: z
    .string()
    .trim()
    .refine((val) => val === '' || /^[\d\s+\-().]{7,20}$/.test(val), {
      message: 'Please enter a valid phone number',
    })
    .optional()
    .default(''),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export const verifyResetCodeSchema = z.object({
  email: emailField,
  code: codeField,
});

export const resetPasswordSchema = z.object({
  email: emailField,
  code: codeField,
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(128),
});
