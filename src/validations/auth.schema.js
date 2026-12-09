import { z } from 'zod';

export const orgRegisterSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters').max(120),
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, 'Enter a valid phone number (e.g. +91 98765 43210)'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  logoUrl: z.string().trim().url('Invalid logo URL').optional().or(z.literal('')),
  description: z.string().trim().max(500, 'Description max 500 characters').optional().or(z.literal('')),
});

export const orgUpdateSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters').max(120),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d\s()-]{7,20}$/, 'Enter a valid phone number (e.g. +91 98765 43210)'),
  logoUrl: z.string().trim().url('Invalid logo URL').optional().or(z.literal('')),
  description: z.string().trim().max(500, 'Description max 500 characters').optional().or(z.literal('')),
});

export const orgLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});
