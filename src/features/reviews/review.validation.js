import { z } from 'zod';
import { bdPhoneSchema, objectIdSchema } from '../../core/middlewares/validate.middleware.js';

export const reviewIdParamSchema = {
  params: z.object({ id: objectIdSchema }),
};

export const listPublicReviewsSchema = {
  query: z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(50).optional().default(6),
  }),
};

export const createReviewSchema = {
  body: z.object({
    customerName: z
      .string({ required_error: 'Customer name is required' })
      .trim()
      .min(2, 'নাম কমপক্ষে ২ অক্ষরের হতে হবে')
      .max(60, 'নাম সর্বোচ্চ ৬০ অক্ষরের মধ্যে দিন'),
    customerPhone: bdPhoneSchema.or(z.literal('')).optional().default(''),
    rating: z.coerce
      .number({ required_error: 'Rating is required' })
      .int('রেটিং ১ থেকে ৫-এর মধ্যে পূর্ণসংখ্যা হতে হবে')
      .min(1, 'সর্বনিম্ন ১ স্টার রেটিং দিন')
      .max(5, 'সর্বোচ্চ ৫ স্টার রেটিং দেওয়া যাবে'),
    comment: z
      .string({ required_error: 'Review comment is required' })
      .trim()
      .min(5, 'রিভিউ কমপক্ষে ৫ অক্ষরের লিখুন')
      .max(400, 'রিভিউ সর্বোচ্চ ৪০০ অক্ষরের মধ্যে লিখুন'),
    barber: objectIdSchema.nullable().optional().default(null),
    serviceName: z.string().trim().max(80).optional().default(''),
  }),
};
