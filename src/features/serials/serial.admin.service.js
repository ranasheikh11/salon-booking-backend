import { emitAdminEvent, emitPublicEvent } from '../../config/socket.js';
import { AppError } from '../../core/errors/AppError.js';
import { Barber } from '../barbers/barber.model.js';
import { Seat } from '../seats/seat.model.js';
import { Serial } from './serial.model.js';
import {
  getTodayKey,
  nextDailySerialNumber,
  releaseSeatAndBarber,
  resolveBookedServices,
  sanitizeSerialForPublic,
} from './serial.helper.js';

export async function listSerialsForAdmin({ dateKey, status, source } = {}) {
  const filter = { dateKey: dateKey || getTodayKey() };
  if (status) filter.status = status;
  if (source) filter.source = source;

  return Serial.find(filter)
    .sort({ serialNumber: 1 })
    .populate('preferredBarber', 'name')
    .populate('assignedBarber', 'name')
    .populate('assignedSeat', 'seatNumber label');
}

export async function createWalkInSerial(payload) {
  const today = getTodayKey();
  const guestCount = payload.guestCount || 1;
  const { booked, totalAmount, estimatedDuration } = await resolveBookedServices(payload.serviceIds);
  const serialNumber = await nextDailySerialNumber(today);

  const serial = await Serial.create({
    serialNumber,
    dateKey: today,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone || 'walk-in',
    guestCount,
    services: booked,
    totalAmount: totalAmount * guestCount,
    estimatedDuration: estimatedDuration * guestCount,
    preferredBarber: payload.preferredBarber || null,
    notes: payload.notes || '',
    source: 'walk_in',
  });

  emitAdminEvent('serial:created', serial);
  emitPublicEvent('serial:created', sanitizeSerialForPublic(serial));
  return serial;
}

async function assignSeatAndBarberOnInSeat(serial, payload) {
  serial.calledAt = new Date();
  if (payload.assignedSeat) {
    const seat = await Seat.findByIdAndUpdate(
      payload.assignedSeat,
      { status: 'occupied', currentSerial: serial._id },
      { new: true }
    );
    if (!seat) throw new AppError(404, `Assigned seat "${payload.assignedSeat}" not found`);
    serial.assignedSeat = seat._id;
    emitPublicEvent('seat:updated', { action: 'occupied', seat });
  }
  if (payload.assignedBarber) {
    const barber = await Barber.findByIdAndUpdate(
      payload.assignedBarber,
      { dutyStatus: 'busy' },
      { new: true }
    );
    if (!barber) throw new AppError(404, `Assigned barber "${payload.assignedBarber}" not found`);
    serial.assignedBarber = barber._id;
    emitPublicEvent('barber:updated', { action: 'busy', barber });
  }
}

export async function updateSerialStatus(id, payload) {
  const serial = await Serial.findById(id);
  if (!serial) throw new AppError(404, `Serial with ID "${id}" was not found`);

  if (payload.status === 'in_seat') {
    await assignSeatAndBarberOnInSeat(serial, payload);
  }

  if (payload.status === 'completed' || payload.status === 'cancelled') {
    await releaseSeatAndBarber(serial);
    if (payload.status === 'completed') {
      serial.completedAt = new Date();
      serial.paymentMethod =
        payload.paymentMethod && payload.paymentMethod !== 'none' ? payload.paymentMethod : 'cash';
      serial.paidAmount = payload.paidAmount !== undefined ? payload.paidAmount : serial.totalAmount;
      serial.isPaid = true;
    }
  }

  serial.status = payload.status;
  if (payload.notes !== undefined) serial.notes = payload.notes;
  await serial.save();

  emitAdminEvent('serial:updated', serial);
  emitPublicEvent('serial:updated', sanitizeSerialForPublic(serial));
  return serial;
}
