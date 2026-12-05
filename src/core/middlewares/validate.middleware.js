import { z } from 'zod';
import { AppError } from '../errors/AppError.js';

export const objectIdSchema = z
  .string({ required_error: 'ID is required' })
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid ID format; expected a 24-character MongoDB ObjectId');

export const bdPhoneSchema = z
  .string({ required_error: 'Phone number is required' })
  .trim()
  .regex(
    /^01[3-9]\d{8}$/,
    'Phone number must be a valid 11-digit Bangladeshi number starting with 01 (e.g., 01712345678)'
  );

export function validate(schemas) {
  return (req, _res, next) => {
    const formattedErrors = [];

    for (const target of ['params', 'query', 'body']) {
      if (!schemas[target]) continue;
      const result = schemas[target].safeParse(req[target]);

      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path.length ? issue.path.join('.') : target;
          formattedErrors.push({ field, message: issue.message });
        }
      } else {
        req[target] = result.data;
      }
    }

    if (formattedErrors.length > 0) {
      const summary = formattedErrors.map((e) => `${e.field}: ${e.message}`).join('; ');
      return next(new AppError(400, `Validation failed — ${summary}`, formattedErrors));
    }

    return next();
  };
}
