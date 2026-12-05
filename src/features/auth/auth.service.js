import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { AppError } from '../../core/errors/AppError.js';
import { Admin } from './auth.model.js';

function signToken(adminId) {
  return jwt.sign({ id: adminId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export async function loginAdmin({ email, password }) {
  const normalizedEmail = email.toLowerCase();
  console.log(`[AUTH] Admin login attempt: ${normalizedEmail}`);

  const admin = await Admin.findOne({ email: normalizedEmail });
  if (!admin) {
    console.warn(`[AUTH] Admin login failed (account not found): ${normalizedEmail}`);
    throw new AppError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, admin.passwordHash);
  if (!isMatch) {
    console.warn(`[AUTH] Admin login failed (wrong password): ${normalizedEmail}`);
    throw new AppError(401, 'Invalid email or password');
  }

  const token = signToken(admin._id);
  console.log(`[AUTH] Admin login success: ${admin.email} (${admin.role})`);
  return {
    token,
    admin: { id: admin._id, name: admin.name, email: admin.email, role: admin.role },
  };
}

export async function changeAdminPassword(adminId, { currentPassword, newPassword }) {
  const admin = await Admin.findById(adminId);
  if (!admin) throw new AppError(404, 'Admin account not found');

  const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
  if (!isMatch) {
    throw new AppError(400, 'Current password is incorrect', [
      { field: 'currentPassword', message: 'Current password does not match our records' },
    ]);
  }

  admin.passwordHash = await bcrypt.hash(newPassword, 10);
  await admin.save();
}

export async function registerFcmToken(adminId, token) {
  await Admin.findByIdAndUpdate(adminId, { $addToSet: { fcmTokens: token } });
}

export async function removeFcmToken(adminId, token) {
  await Admin.findByIdAndUpdate(adminId, { $pull: { fcmTokens: token } });
}
