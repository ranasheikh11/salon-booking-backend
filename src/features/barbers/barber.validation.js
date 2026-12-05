import { z } from 'zod';
import { bdPhoneSchema, objectIdSchema } from '../../core/middlewares/validate.middleware.js';

export const barberIdParamSchema = {
  params: z.object({ id: objectIdSchema }),
};

export const listBarbersQuerySchema = {
  query: z.object({
    includeInactive: z.enum(['true', 'false']).optional(),
  }),
};

export const createBarberSchema = {
  body: z.object({
    name: z.string({ required_error: 'Barber name is required' }).trim().min(2, 'Barber name must be at least 2 characters'),
    phone: bdPhoneSchema.or(z.literal('')).optional().default(''),
    specialty: z.string().trim().min(2, 'Specialty must be at least 2 characters').optional().default('Haircut & Beard'),
    experienceYears: z.coerce.number().min(0, 'experienceYears cannot be negative').max(60).optional().default(1),
    bio: z.string().trim().max(300, 'Bio must be 300 characters or fewer').optional().default(''),
    photoUrl: z.string().trim().url('photoUrl must be a valid URL').or(z.literal('')).optional().default(''),
    photoPublicId: z.string().trim().optional().default(''),
    dutyStatus: z.enum(['available', 'busy', 'off_today']).optional().default('available'),
    assignedSeat: objectIdSchema.nullable().optional().default(null),
  }),
};

export const updateBarberSchema = {
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      name: z.string().trim().min(2, 'Barber name must be at least 2 characters').optional(),
      phone: bdPhoneSchema.or(z.literal('')).optional(),
      specialty: z.string().trim().min(2).optional(),
      experienceYears: z.coerce.number().min(0).max(60).optional(),
      bio: z.string().trim().max(300).optional(),
      photoUrl: z.string().trim().url('photoUrl must be a valid URL').or(z.literal('')).optional(),
      photoPublicId: z.string().trim().optional(),
      dutyStatus: z.enum(['available', 'busy', 'off_today']).optional(),
      assignedSeat: objectIdSchema.nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update barber details',
    }),
};

export const updateBarberDutySchema = {
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    dutyStatus: z.enum(['available', 'busy', 'off_today'], {
      required_error: 'dutyStatus is required',
      invalid_type_error: 'dutyStatus must be available, busy, or off_today',
    }),
  }),
};
