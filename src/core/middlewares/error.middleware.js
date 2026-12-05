import { MulterError } from 'multer';
import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';

function normalizeError(err) {
  if (err instanceof AppError) return err;

  if (err?.name === 'CastError') {
    return new AppError(400, `Invalid ${err.path}: "${err.value}" is not a valid identifier`, [
      { field: err.path, message: `Invalid value "${err.value}"` },
    ]);
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    const value = err.keyValue?.[field];
    return new AppError(409, `Duplicate ${field}: "${value}" already exists`, [
      { field, message: `"${value}" is already in use` },
    ]);
  }

  if (err?.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    const summary = errors.map((e) => `${e.field}: ${e.message}`).join('; ');
    return new AppError(400, `Database validation failed — ${summary}`, errors);
  }

  if (err?.name === 'JsonWebTokenError') {
    return new AppError(401, 'Invalid authentication token. Please log in again.');
  }

  if (err?.name === 'TokenExpiredError') {
    return new AppError(401, 'Your login session has expired. Please log in again.');
  }

  if (err instanceof MulterError) {
    const msg =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded image exceeds the maximum allowed size of 5 MB'
        : `File upload error: ${err.message}`;
    return new AppError(400, msg, [{ field: err.field || 'image', message: msg }]);
  }

  return new AppError(err?.statusCode || 500, err?.message || 'Internal server error');
}

export function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(err, _req, res, _next) {
  const normalized = normalizeError(err);

  if (env.NODE_ENV === 'development' && normalized.statusCode >= 500) {
    console.error('Unhandled error:', err);
  }

  const response = {
    success: false,
    statusCode: normalized.statusCode,
    message: normalized.message,
    errors: normalized.errors || [],
  };

  if (env.NODE_ENV === 'development' && normalized.statusCode >= 500) {
    response.stack = err.stack;
  }

  return res.status(normalized.statusCode).json(response);
}
