import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email required').toLowerCase(),
  phone: z.string().trim().max(30).optional().default(''),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
});

export const verifyResetCodeSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  code: z.string().trim().length(6, '6-digit verification code is required'),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email('Valid email required').toLowerCase(),
  code: z.string().trim().length(6, '6-digit verification code is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters').max(128),
});
