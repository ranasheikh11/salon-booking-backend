import { z } from 'zod';
import { objectIdSchema } from '../../core/middlewares/validate.middleware.js';

export const blockFromSerialSchema = {
  params: z.object({ serialId: objectIdSchema }),
  body: z.object({
    reason: z.string().trim().max(120).optional().default('ভুয়া সিরিয়াল / No-Show'),
  }),
};

export const unblockParamSchema = {
  params: z.object({ id: objectIdSchema }),
};
