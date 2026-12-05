import { sendMulticastPush } from '../../config/firebase.js';
import { emitAdminEvent, emitPublicEvent } from '../../config/socket.js';
import { AppError } from '../../core/errors/AppError.js';
import { getDhakaDateKey, maskPhone } from '../../core/utils/dateHelper.js';
import { Admin } from '../auth/auth.model.js';
import { Barber } from '../barbers/barber.model.js';
import { SalonSettings } from '../salon/salon.model.js';
import { Seat } from '../seats/seat.model.js';
import { Service } from '../services/service.model.js';

export async function resolveBookedServices(serviceIds) {
  const services = await Service.find({ _id: { $in: serviceIds }, isActive: true });
  if (services.length !== serviceIds.length) {
    throw new AppError(400, 'One or more selected services are invalid or currently unavailable', [
      { field: 'serviceIds', message: 'Invalid or inactive service ID included' },
    ]);
  }

  const booked = services.map((s) => ({
    serviceId: s._id,
    name: s.name,
    price: s.price,
    durationMinutes: s.durationMinutes,
  }));

  const totalAmount = booked.reduce((sum, s) => sum + s.price, 0);
  const estimatedDuration = booked.reduce((sum, s) => sum + s.durationMinutes, 0);
  return { booked, totalAmount, estimatedDuration };
}

export async function nextDailySerialNumber(today) {
  const settings = await SalonSettings.findOne({ key: 'default' });
  if (settings && settings.currentDateKey !== today) {
    settings.currentDateKey = today;
    settings.lastSerialNumber = 0;
    await settings.save();
  }

  const updated = await SalonSettings.findOneAndUpdate(
    { key: 'default' },
    { $inc: { lastSerialNumber: 1 }, $set: { currentDateKey: today } },
    { new: true, upsert: true }
  );
  return updated.lastSerialNumber;
}

export function sanitizeSerialForPublic(serial) {
  const obj = serial.toObject ? serial.toObject() : { ...serial };
  obj.customerPhone = maskPhone(obj.customerPhone);
  return obj;
}

export async function notifyAdminsNewOnlineSerial(serial) {
  emitAdminEvent('serial:created', serial);
  emitPublicEvent('serial:created', sanitizeSerialForPublic(serial));

  const admins = await Admin.find({ fcmTokens: { $exists: true, $ne: [] } }).select('fcmTokens');
  const tokens = [...new Set(admins.flatMap((a) => a.fcmTokens))];
  if (!tokens.length) return;

  const serviceNames = serial.services.map((s) => s.name).join(', ');
  const guestTag = (serial.guestCount || 1) > 1 ? ` (${serial.guestCount} জন)` : '';
  const { invalidTokens } = await sendMulticastPush(tokens, {
    title: `নতুন অনলাইন সিরিয়াল #${serial.serialNumber}${guestTag}`,
    body: `${serial.customerName} (${serial.customerPhone}) — ${serviceNames} (৳${serial.totalAmount})`,
    data: { serialId: serial._id, serialNumber: serial.serialNumber },
  });

  if (invalidTokens.length) {
    await Admin.updateMany({}, { $pull: { fcmTokens: { $in: invalidTokens } } });
  }
}

export async function releaseSeatAndBarber(serial) {
  if (serial.assignedSeat) {
    const seat = await Seat.findByIdAndUpdate(
      serial.assignedSeat,
      { status: 'available', currentSerial: null },
      { new: true }
    );
    if (seat) emitPublicEvent('seat:updated', { action: 'released', seat });
  }
  if (serial.assignedBarber) {
    const barber = await Barber.findByIdAndUpdate(
      serial.assignedBarber,
      { dutyStatus: 'available' },
      { new: true }
    );
    if (barber) emitPublicEvent('barber:updated', { action: 'released', barber });
  }
}

export function getTodayKey() {
  return getDhakaDateKey();
}
