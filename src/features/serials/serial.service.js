import { AppError } from '../../core/errors/AppError.js';
import { Barber } from '../barbers/barber.model.js';
import { SalonSettings } from '../salon/salon.model.js';
import { assertBookingAllowed } from './serial.guard.js';
import { Serial } from './serial.model.js';
import {
  getTodayKey,
  nextDailySerialNumber,
  notifyAdminsNewOnlineSerial,
  resolveBookedServices,
  sanitizeSerialForPublic,
} from './serial.helper.js';

export async function bookOnlineSerial(payload, meta = {}) {
  const settings = await SalonSettings.findOne({ key: 'default' });
  if (settings?.status === 'closed') {
    throw new AppError(400, 'সেলুন এখন বন্ধ আছে। অনলাইন সিরিয়াল বুকিং সাময়িকভাবে বন্ধ রয়েছে।');
  }
  const today = getTodayKey();
  const deviceId = meta.deviceId || '';
  const clientIp = meta.clientIp || '';
  await assertBookingAllowed({ today, customerPhone: payload.customerPhone, deviceId, clientIp });

  if (payload.preferredBarber) {
    const barber = await Barber.findById(payload.preferredBarber);
    if (!barber || !barber.isActive || barber.dutyStatus === 'off_today') {
      throw new AppError(400, 'নির্বাচিত স্টাইলিস্ট আজ ছুটিতে আছেন। অনুগ্রহ করে অন্যজন বা "যেকোনো স্টাইলিস্ট" বেছে নিন।');
    }
  }

  const guestCount = payload.guestCount || 1;
  const { booked, totalAmount, estimatedDuration } = await resolveBookedServices(payload.serviceIds);
  const serialNumber = await nextDailySerialNumber(today);

  const serial = await Serial.create({
    serialNumber,
    dateKey: today,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    guestCount,
    services: booked,
    totalAmount: totalAmount * guestCount,
    estimatedDuration: estimatedDuration * guestCount,
    preferredBarber: payload.preferredBarber || null,
    notes: payload.notes || '',
    deviceId,
    clientIp,
    source: 'online',
  });

  await notifyAdminsNewOnlineSerial(serial);
  return serial;
}

export async function trackSerialByPhone(phone) {
  const today = getTodayKey();
  const serial = await Serial.findOne({ dateKey: today, customerPhone: phone })
    .sort({ createdAt: -1 })
    .populate('preferredBarber', 'name photoUrl')
    .populate('assignedBarber', 'name photoUrl')
    .populate('assignedSeat', 'seatNumber label');

  if (!serial) {
    throw new AppError(404, `আজ ${phone} নম্বরে কোনো সিরিয়াল পাওয়া যায়নি`);
  }

  let peopleAhead = 0;
  if (serial.status === 'waiting') {
    const aheadDocs = await Serial.find({
      dateKey: today,
      status: 'waiting',
      serialNumber: { $lt: serial.serialNumber },
    }).select('guestCount');
    peopleAhead = aheadDocs.reduce((sum, item) => sum + (item.guestCount || 1), 0);
  }

  return { serial, peopleAhead };
}

export async function getLiveQueue() {
  const today = getTodayKey();
  const serials = await Serial.find({ dateKey: today, status: { $in: ['in_seat', 'waiting'] } })
    .sort({ serialNumber: 1 })
    .populate('assignedSeat', 'seatNumber label')
    .populate('assignedBarber', 'name');

  const safeList = serials.map(sanitizeSerialForPublic);
  return {
    running: safeList.filter((s) => s.status === 'in_seat'),
    waiting: safeList.filter((s) => s.status === 'waiting'),
  };
}
