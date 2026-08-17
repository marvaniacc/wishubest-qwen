import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['patient', 'provider', 'affiliate']),
  profile: z.object({
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    providerType: z.enum(['doctor', 'hospital', 'hotel', 'translator']).optional(),
    displayName: z.string().optional(),
  }).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const logoutSchema = z.object({});

export const profileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  dateOfBirth: z.string().optional(),
  gender: z.string().optional(),
});
