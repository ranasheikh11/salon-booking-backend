import { z } from 'zod';

export const uploadQuerySchema = {
  query: z.object({
    folder: z.enum(['salon', 'barbers', 'services', 'general']).optional().default('general'),
  }),
};

export const deleteImageSchema = {
  body: z.object({
    publicId: z.string({ required_error: 'publicId is required' }).trim().min(1, 'publicId cannot be empty'),
  }),
};
