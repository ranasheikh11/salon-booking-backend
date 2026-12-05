import { emitPublicEvent } from '../../config/socket.js';
import { AppError } from '../../core/errors/AppError.js';
import { Seat } from '../seats/seat.model.js';
import { deleteCloudinaryImage } from '../upload/upload.service.js';
import { Barber } from './barber.model.js';

async function validateAssignedSeat(seatId) {
  if (!seatId) return null;
  const seat = await Seat.findById(seatId);
  if (!seat || !seat.isActive) {
    throw new AppError(404, `Assigned seat with ID "${seatId}" was not found or is inactive`);
  }
  return seat;
}

export async function listBarbers({ includeInactive = false } = {}) {
  const filter = includeInactive ? {} : { isActive: true };
  return Barber.find(filter).sort({ createdAt: 1 }).populate('assignedSeat', 'seatNumber label status');
}

export async function getBarberById(id) {
  const barber = await Barber.findById(id).populate('assignedSeat', 'seatNumber label status');
  if (!barber) throw new AppError(404, `Barber with ID "${id}" was not found`);
  return barber;
}

export async function createBarber(payload) {
  await validateAssignedSeat(payload.assignedSeat);
  const barber = await Barber.create(payload);

  if (payload.assignedSeat) {
    await Seat.findByIdAndUpdate(payload.assignedSeat, { assignedBarber: barber._id });
  }

  const populated = await getBarberById(barber._id);
  emitPublicEvent('barber:updated', { action: 'created', barber: populated });
  return populated;
}

export async function updateBarber(id, payload) {
  const barber = await Barber.findById(id);
  if (!barber) throw new AppError(404, `Barber with ID "${id}" was not found`);

  if (payload.assignedSeat !== undefined) {
    await validateAssignedSeat(payload.assignedSeat);
    if (barber.assignedSeat && String(barber.assignedSeat) !== String(payload.assignedSeat)) {
      await Seat.findByIdAndUpdate(barber.assignedSeat, { assignedBarber: null });
    }
    if (payload.assignedSeat) {
      await Seat.findByIdAndUpdate(payload.assignedSeat, { assignedBarber: barber._id });
    }
  }

  if (payload.photoPublicId && barber.photoPublicId && payload.photoPublicId !== barber.photoPublicId) {
    await deleteCloudinaryImage(barber.photoPublicId).catch(() => null);
  }

  Object.assign(barber, payload);
  await barber.save();

  const populated = await getBarberById(barber._id);
  emitPublicEvent('barber:updated', { action: 'updated', barber: populated });
  return populated;
}

export async function updateBarberDutyStatus(id, dutyStatus) {
  const barber = await Barber.findByIdAndUpdate(id, { dutyStatus }, { new: true }).populate(
    'assignedSeat',
    'seatNumber label status'
  );
  if (!barber) throw new AppError(404, `Barber with ID "${id}" was not found`);

  emitPublicEvent('barber:updated', { action: 'status_changed', barber });
  return barber;
}

export async function deleteBarber(id) {
  const barber = await Barber.findById(id);
  if (!barber) throw new AppError(404, `Barber with ID "${id}" was not found`);

  if (barber.assignedSeat) {
    await Seat.findByIdAndUpdate(barber.assignedSeat, { assignedBarber: null });
  }
  if (barber.photoPublicId) {
    await deleteCloudinaryImage(barber.photoPublicId).catch(() => null);
  }

  await barber.deleteOne();
  emitPublicEvent('barber:updated', { action: 'deleted', barberId: id });
  return { id };
}
