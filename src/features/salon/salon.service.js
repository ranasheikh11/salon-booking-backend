import { emitPublicEvent } from '../../config/socket.js';
import { AppError } from '../../core/errors/AppError.js';
import { getDhakaDateKey } from '../../core/utils/dateHelper.js';
import { Barber } from '../barbers/barber.model.js';
import { Seat } from '../seats/seat.model.js';
import { Serial } from '../serials/serial.model.js';
import { Service } from '../services/service.model.js';
import { deleteCloudinaryImage } from '../upload/upload.service.js';
import { SalonSettings } from './salon.model.js';

export async function getOrCreateSalonSettings() {
  let settings = await SalonSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await SalonSettings.create({ key: 'default', currentDateKey: getDhakaDateKey() });
  }
  return settings;
}

export async function getPublicOverview() {
  const today = getDhakaDateKey();
  const [salon, seats, barbers, services, waitingSerials, runningSerials] = await Promise.all([
    getOrCreateSalonSettings(),
    Seat.find({ isActive: true }).sort({ seatNumber: 1 }).populate('assignedBarber', 'name photoUrl dutyStatus'),
    Barber.find({ isActive: true }).sort({ createdAt: 1 }).populate('assignedSeat', 'seatNumber label'),
    Service.find({ isActive: true }).sort({ category: 1, price: 1 }),
    Serial.find({ dateKey: today, status: 'waiting' }).select('guestCount'),
    Serial.find({ dateKey: today, status: 'in_seat' })
      .sort({ serialNumber: 1 })
      .select('serialNumber guestCount assignedSeat assignedBarber status')
      .populate('assignedSeat', 'seatNumber label')
      .populate('assignedBarber', 'name'),
  ]);

  const waitingCount = waitingSerials.reduce((sum, item) => sum + (item.guestCount || 1), 0);
  const availableSeats = seats.filter((s) => s.status === 'available').length;
  const activeBarbers = barbers.filter((b) => b.dutyStatus !== 'off_today').length;

  return {
    salon,
    liveStats: {
      totalSeats: seats.length,
      availableSeats,
      activeBarbers,
      waitingCount,
      runningSerials,
    },
    seats,
    barbers,
    services,
  };
}

export async function updateSalonSettings(payload) {
  const settings = await getOrCreateSalonSettings();
  const rest = { ...payload };
  for (const key of ['whyChooseUs', 'styleShowcase', 'footer']) {
    if (rest[key] && typeof rest[key] === 'object') {
      const current = settings[key]?.toObject?.() ?? settings[key] ?? {};
      settings[key] = { ...current, ...rest[key] };
      delete rest[key];
    }
  }
  Object.assign(settings, rest);
  await settings.save();
  emitPublicEvent('salon:status_updated', settings);
  return settings;
}

export async function updateSalonStatus({ status, breakNote = '' }) {
  const settings = await getOrCreateSalonSettings();
  settings.status = status;
  settings.breakNote = status === 'break' ? breakNote : '';
  await settings.save();
  emitPublicEvent('salon:status_updated', settings);
  return settings;
}

export async function addGalleryImage(item) {
  const settings = await getOrCreateSalonSettings();
  settings.gallery.push(item);
  await settings.save();
  emitPublicEvent('salon:status_updated', settings);
  return settings;
}

export async function removeGalleryImage(publicId) {
  const settings = await getOrCreateSalonSettings();
  const exists = settings.gallery.some((img) => img.publicId === publicId);
  if (!exists) {
    throw new AppError(404, `Gallery image with publicId "${publicId}" was not found`);
  }

  settings.gallery = settings.gallery.filter((img) => img.publicId !== publicId);
  await settings.save();
  await deleteCloudinaryImage(publicId).catch(() => null);
  emitPublicEvent('salon:status_updated', settings);
  return settings;
}
