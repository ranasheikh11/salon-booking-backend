import { AppError } from '../../core/errors/AppError.js';
import { Serial } from '../serials/serial.model.js';
import { BlockedContact } from './blocked.model.js';

export async function isContactBlocked({ phone = '', deviceId = '' }) {
  const filters = [];
  if (phone) filters.push({ phone: String(phone).trim() });
  if (deviceId) filters.push({ deviceId: String(deviceId).trim() });
  if (filters.length === 0) return false;
  const hit = await BlockedContact.findOne({ $or: filters }).lean();
  return Boolean(hit);
}

export async function listBlockedContacts() {
  return BlockedContact.find().sort({ createdAt: -1 }).lean();
}

export async function blockFromSerial(serialId, reason = 'ভুয়া সিরিয়াল / No-Show') {
  const serial = await Serial.findById(serialId);
  if (!serial) throw new AppError(404, 'সিরিয়ালটি পাওয়া যায়নি');

  const phone = serial.customerPhone || '';
  const deviceId = serial.deviceId || '';
  if (!phone && !deviceId) {
    throw new AppError(400, 'ব্লক করার জন্য এই সিরিয়ালে কোনো নম্বর বা ডিভাইস পাওয়া যায়নি');
  }

  const or = [];
  if (phone) or.push({ phone });
  if (deviceId) or.push({ deviceId });
  const existing = await BlockedContact.findOne({ $or: or });
  if (existing) return existing;

  const entry = await BlockedContact.create({ phone, deviceId, reason });
  if (serial.status === 'waiting') {
    serial.status = 'cancelled';
    await serial.save();
  }
  return entry;
}

export async function unblockContact(id) {
  const deleted = await BlockedContact.findByIdAndDelete(id);
  if (!deleted) throw new AppError(404, 'ব্লক করা রেকর্ডটি পাওয়া যায়নি');
  return { id };
}
