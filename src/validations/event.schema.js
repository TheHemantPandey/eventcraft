import { z } from 'zod';

export const ticketCategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Ticket name is required').max(80),
  description: z.string().trim().max(240).optional().or(z.literal('')),
  capacity: z.coerce.number().int().min(1, 'Capacity must be at least 1').max(100000),
});

export const createEventSchema = z
  .object({
    name: z.string().trim().min(3, 'Event name must be at least 3 characters').max(150),
    slug: z
      .string()
      .trim()
      .min(3, 'Slug must be at least 3 characters')
      .max(100)
      .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
      .optional()
      .or(z.literal('')),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
    category: z.string().trim().min(2, 'Category is required').max(60),
    date: z.string().min(1, 'Event date is required'),
    startTime: z.string().min(1, 'Start time is required'),
    endTime: z.string().min(1, 'End time is required'),
    mode: z.enum(['ONLINE', 'OFFLINE']),
    venue: z.string().trim().min(2, 'Venue or meeting link is required').max(250),
    organizerDetails: z.string().trim().max(500).optional().or(z.literal('')),
    contactEmail: z.string().trim().email('Valid contact email is required'),
    contactPhone: z.string().trim().max(30).optional().or(z.literal('')),
    bannerUrl: z.string().trim().url().optional().or(z.literal('')),
    logoUrl: z.string().trim().url().optional().or(z.literal('')),
    galleryImages: z.array(z.string().url()).optional().default([]),
    promoVideoUrl: z.string().trim().url('Invalid video URL').optional().or(z.literal('')),
    maxRegistrations: z.coerce.number().int().min(1, 'Max registrations must be at least 1'),
    regStartDate: z.string().min(1, 'Registration start date is required'),
    regEndDate: z.string().min(1, 'Registration end date is required'),
    ticketCategories: z
      .array(ticketCategorySchema)
      .min(1, 'Add at least one ticket category'),
  })
  .refine(
    (data) => new Date(data.regEndDate) >= new Date(data.regStartDate),
    {
      message: 'Registration end date must be after start date',
      path: ['regEndDate'],
    }
  );

const validDateString = z
  .string()
  .min(1, 'Date is required')
  .refine((val) => !Number.isNaN(new Date(val).getTime()), 'Invalid date');

export const updateEventSchema = z
  .object({
    name: z.string().trim().min(3, 'Event name must be at least 3 characters').max(150).optional(),
    description: z
      .string()
      .trim()
      .min(10, 'Description must be at least 10 characters')
      .max(5000)
      .optional(),
    category: z.string().trim().min(2, 'Category is required').max(60).optional(),
    date: validDateString.optional(),
    startTime: z.string().min(1, 'Start time is required').optional(),
    endTime: z.string().min(1, 'End time is required').optional(),
    mode: z.enum(['ONLINE', 'OFFLINE']).optional(),
    venue: z.string().trim().min(2, 'Venue or meeting link is required').max(250).optional(),
    organizerDetails: z.string().trim().max(500).nullable().optional().or(z.literal('')),
    contactEmail: z.string().trim().email('Valid contact email is required').optional(),
    contactPhone: z.string().trim().max(30).nullable().optional().or(z.literal('')),
    bannerUrl: z.string().trim().url('Invalid banner URL').nullable().optional().or(z.literal('')),
    logoUrl: z.string().trim().url('Invalid logo URL').nullable().optional().or(z.literal('')),
    galleryImages: z.array(z.string().url('Invalid gallery image URL')).optional(),
    promoVideoUrl: z.string().trim().url('Invalid video URL').nullable().optional().or(z.literal('')),
    maxRegistrations: z.coerce
      .number()
      .int('Max registrations must be a whole number')
      .min(1, 'Max registrations must be at least 1')
      .optional(),
    regStartDate: validDateString.optional(),
    regEndDate: validDateString.optional(),
    landingConfig: z.record(z.any()).optional(),
    formSchema: z.array(z.any()).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'CLOSED', 'CANCELLED']).optional(),
  })
  .refine(
    (data) => {
      if (data.regStartDate && data.regEndDate) {
        return new Date(data.regEndDate) >= new Date(data.regStartDate);
      }
      return true;
    },
    {
      message: 'Registration end date must be after start date',
      path: ['regEndDate'],
    }
  );

export const updateTicketsSchema = z
  .object({
    maxRegistrations: z.coerce
      .number()
      .int('Max registrations must be a whole number')
      .min(1, 'Max registrations must be at least 1'),
    regStartDate: validDateString,
    regEndDate: validDateString,
    ticketCategories: z
      .array(ticketCategorySchema)
      .min(1, 'At least one ticket category is required.'),
  })
  .refine(
    (data) => new Date(data.regEndDate) >= new Date(data.regStartDate),
    {
      message: 'Registration end date must be after start date',
      path: ['regEndDate'],
    }
  );
