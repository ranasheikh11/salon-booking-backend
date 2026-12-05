import { AppError } from '../../core/errors/AppError.js';
import { isFakePhonePattern } from '../../core/utils/phoneGuard.js';
import { isContactBlocked } from '../blocked/blocked.service.js';
import { Serial } from './serial.model.js';

export async function assertBookingAllowed({ today, customerPhone, deviceId, clientIp }) {
  if (isFakePhonePattern(customerPhone)) {
    throw new AppError(400, 'অনুগ্রহ করে আপনার সঠিক মোবাইল নম্বর দিন।', [
      { field: 'customerPhone', message: 'সঠিক ১১ ডিজিটের সচল মোবাইল নম্বর দিন' },
    ]);
  }
  if (await isContactBlocked({ phone: customerPhone, deviceId })) {
    throw new AppError(403, 'এই নম্বর বা ডিভাইস থেকে অনলাইন সিরিয়াল সাময়িকভাবে বন্ধ রয়েছে।');
  }

  const existing = await Serial.findOne({
    dateKey: today,
    customerPhone,
    status: { $in: ['waiting', 'in_seat'] },
  });
  if (existing) {
    throw new AppError(
      409,
      `আপনার এই নম্বরে আজ ইতিমধ্যেই একটি সক্রিয় সিরিয়াল (#${existing.serialNumber}) রয়েছে`,
      [{ field: 'customerPhone', message: `আজ ইতিমধ্যেই সিরিয়াল #${existing.serialNumber} নেওয়া আছে` }]
    );
  }
  if (deviceId) {
    const devActive = await Serial.findOne({ dateKey: today, deviceId, status: { $in: ['waiting', 'in_seat'] } });
    if (devActive) {
      throw new AppError(409, `এই ডিভাইস থেকে ইতিমধ্যেই সিরিয়াল #${devActive.serialNumber} নেওয়া আছে`);
    }
  }
  if (clientIp) {
    const ipCount = await Serial.countDocuments({ dateKey: today, clientIp, source: 'online', status: { $in: ['waiting', 'in_seat'] } });
    if (ipCount >= 2) {
      throw new AppError(429, 'একই নেটওয়ার্ক থেকে একসাথে সর্বোচ্চ ২টি সক্রিয় সিরিয়াল নেওয়া যাবে।');
    }
  }
}
