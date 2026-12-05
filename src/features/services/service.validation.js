import { z } from 'zod';
import { objectIdSchema } from '../../core/middlewares/validate.middleware.js';

export const serviceIdParamSchema = {
  params: z.object({ id: objectIdSchema }),
};

export const listServicesQuerySchema = {
  query: z.object({
    includeInactive: z.enum(['true', 'false']).optional(),
    category: z.string().trim().optional(),
  }),
};

export const createServiceSchema = {
  body: z.object({
    name: z.string({ required_error: 'Service name is required' }).trim().min(2, 'Service name must be at least 2 characters'),
    category: z.string().trim().min(2).optional().default('Hair'),
    price: z.coerce.number({ required_error: 'Price is required' }).min(0, 'Price cannot be negative'),
    durationMinutes: z.coerce.number().int().min(5, 'Duration must be at least 5 minutes').max(300).optional().default(20),
    description: z.string().trim().max(300).optional().default(''),
    imageUrl: z.string().trim().url('imageUrl must be a valid URL').or(z.literal('')).optional().default(''),
    imagePublicId: z.string().trim().optional().default(''),
  }),
};

export const updateServiceSchema = {
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      name: z.string().trim().min(2).optional(),
      category: z.string().trim().min(2).optional(),
      price: z.coerce.number().min(0).optional(),
      durationMinutes: z.coerce.number().int().min(5).max(300).optional(),
      description: z.string().trim().max(300).optional(),
      imageUrl: z.string().trim().url('imageUrl must be a valid URL').or(z.literal('')).optional(),
      imagePublicId: z.string().trim().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update service',
    }),
};
