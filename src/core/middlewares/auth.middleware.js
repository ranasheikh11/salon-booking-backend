import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { Admin } from '../../features/auth/auth.model.js';

function extractToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export const requireAdminAuth = catchAsync(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError(401, 'Authentication required. Please provide a Bearer token.');
  }

  const decoded = jwt.verify(token, env.JWT_SECRET);
  const admin = await Admin.findById(decoded.id).select('-passwordHash');
  if (!admin) {
    throw new AppError(401, 'Admin account no longer exists. Please log in again.');
  }

  req.admin = admin;
  next();
});

export const optionalAdminAuth = async (req, _res, next) => {
  try {
    const token = extractToken(req);
    if (!token) return next();
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const admin = await Admin.findById(decoded.id).select('-passwordHash');
    if (admin) req.admin = admin;
  } catch {
    // Public fallback if token is invalid/missing on optional routes
  }
  return next();
};
