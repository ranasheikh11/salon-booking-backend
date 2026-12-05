import { z } from 'zod';
import { objectIdSchema } from '../../core/middlewares/validate.middleware.js';

export const seatIdParamSchema = {
  params: z.object({ id: objectIdSchema }),
};

export const createSeatSchema = {
  body: z.object({
    seatNumber: z.coerce.number({ required_error: 'seatNumber is required' }).int().min(1, 'seatNumber must be at least 1'),
    label: z.string().trim().min(1, 'label cannot be empty').optional(),
    status: z.enum(['available', 'occupied', 'maintenance']).optional().default('available'),
    assignedBarber: objectIdSchema.nullable().optional().default(null),
  }),
};

export const updateSeatSchema = {
  params: z.object({ id: objectIdSchema }),
  body: z
    .object({
      seatNumber: z.coerce.number().int().min(1).optional(),
      label: z.string().trim().min(1).optional(),
      status: z.enum(['available', 'occupied', 'maintenance']).optional(),
      assignedBarber: objectIdSchema.nullable().optional(),
      isActive: z.boolean().optional(),
    })
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Provide at least one field to update seat details',
    }),
};

export const updateSeatStatusSchema = {
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    status: z.enum(['available', 'occupied', 'maintenance'], {
      required_error: 'status is required',
      invalid_type_error: 'status must be available, occupied, or maintenance',
    }),
  }),
};
