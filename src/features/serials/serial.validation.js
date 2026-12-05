import { z } from 'zod';
import { bdPhoneSchema, objectIdSchema } from '../../core/middlewares/validate.middleware.js';

const dateKeyRegex = /^\d{4}-\d{2}-\d{2}$/;

const guestCountField = z.coerce
  .number()
  .int('কতজন পূর্ণসংখ্যা হতে হবে')
  .min(1, 'কমপক্ষে ১ জন হতে হবে')
  .max(5, 'একসাথে সর্বোচ্চ ৫ জন বুক করা যাবে')
  .optional()
  .default(1);

export const bookOnlineSerialSchema = {
  body: z.object({
    customerName: z.string({ required_error: 'Customer name is required' }).trim().min(2, 'Customer name must be at least 2 characters'),
    customerPhone: bdPhoneSchema,
    guestCount: guestCountField,
    serviceIds: z.array(objectIdSchema).min(1, 'Select at least one service to book a serial'),
    preferredBarber: objectIdSchema.nullable().optional().default(null),
    notes: z.string().trim().max(200).optional().default(''),
    turnstileToken: z.string().trim().optional().default(''),
  }),
};

export const walkInSerialSchema = {
  body: z.object({
    customerName: z.string({ required_error: 'Customer name is required' }).trim().min(2, 'Customer name must be at least 2 characters'),
    customerPhone: bdPhoneSchema.or(z.literal('')).optional().default(''),
    guestCount: guestCountField,
    serviceIds: z.array(objectIdSchema).min(1, 'Select at least one service'),
    preferredBarber: objectIdSchema.nullable().optional().default(null),
    notes: z.string().trim().max(200).optional().default(''),
    turnstileToken: z.string().trim().optional().default(''),
  }),
};

export const trackPhoneParamSchema = {
  params: z.object({ phone: bdPhoneSchema }),
};

export const listSerialsQuerySchema = {
  query: z.object({
    dateKey: z.string().regex(dateKeyRegex, 'dateKey must be in YYYY-MM-DD format').optional(),
    status: z.enum(['waiting', 'in_seat', 'completed', 'cancelled']).optional(),
    source: z.enum(['online', 'walk_in']).optional(),
  }),
};

export const summaryQuerySchema = {
  query: z.object({
    dateKey: z.string().regex(dateKeyRegex, 'dateKey must be in YYYY-MM-DD format').optional(),
  }),
};

export const updateSerialStatusSchema = {
  params: z.object({ id: objectIdSchema }),
  body: z.object({
    status: z.enum(['waiting', 'in_seat', 'completed', 'cancelled'], {
      required_error: 'status is required',
      invalid_type_error: 'status must be waiting, in_seat, completed, or cancelled',
    }),
    assignedSeat: objectIdSchema.nullable().optional(),
    assignedBarber: objectIdSchema.nullable().optional(),
    paymentMethod: z.enum(['none', 'cash', 'bkash', 'nagad']).optional(),
    paidAmount: z.coerce.number().min(0, 'paidAmount cannot be negative').optional(),
    notes: z.string().trim().max(200).optional(),
  }),
};
