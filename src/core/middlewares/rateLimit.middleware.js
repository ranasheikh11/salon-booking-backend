import rateLimit from 'express-rate-limit';
import { env } from '../../config/env.js';

export const bookingRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skip: () => env.NODE_ENV === 'test',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'অনেকবার বুকিংয়ের চেষ্টা করা হয়েছে। ১৫ মিনিট পর আবার চেষ্টা করুন।',
      errors: [],
    });
  },
});
