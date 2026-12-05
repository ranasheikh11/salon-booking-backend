import { emitPublicEvent } from '../../config/socket.js';
import { AppError } from '../../core/errors/AppError.js';
import { Barber } from '../barbers/barber.model.js';
import { Seat } from './seat.model.js';

async function validateAssignedBarber(barberId) {
  if (!barberId) return null;
  const barber = await Barber.findById(barberId);
  if (!barber || !barber.isActive) {
    throw new AppError(404, `Barber with ID "${barberId}" was not found or is inactive`);
  }
  return barber;
}

export async function listSeats() {
  return Seat.find({ isActive: true })
    .sort({ seatNumber: 1 })
    .populate('assignedBarber', 'name photoUrl dutyStatus')
    .populate('currentSerial', 'serialNumber customerName status');
}

export async function createSeat(payload) {
  await validateAssignedBarber(payload.assignedBarber);
  const label = payload.label || `Seat ${payload.seatNumber}`;
  const seat = await Seat.create({ ...payload, label });

  if (payload.assignedBarber) {
    await Barber.findByIdAndUpdate(payload.assignedBarber, { assignedSeat: seat._id });
  }

  const populated = await Seat.findById(seat._id).populate('assignedBarber', 'name photoUrl dutyStatus');
  emitPublicEvent('seat:updated', { action: 'created', seat: populated });
  return populated;
}

export async function updateSeat(id, payload) {
  const seat = await Seat.findById(id);
  if (!seat) throw new AppError(404, `Seat with ID "${id}" was not found`);

  if (payload.assignedBarber !== undefined) {
    await validateAssignedBarber(payload.assignedBarber);
    if (seat.assignedBarber && String(seat.assignedBarber) !== String(payload.assignedBarber)) {
      await Barber.findByIdAndUpdate(seat.assignedBarber, { assignedSeat: null });
    }
    if (payload.assignedBarber) {
      await Barber.findByIdAndUpdate(payload.assignedBarber, { assignedSeat: seat._id });
    }
  }

  Object.assign(seat, payload);
  await seat.save();

  const populated = await Seat.findById(seat._id).populate('assignedBarber', 'name photoUrl dutyStatus');
  emitPublicEvent('seat:updated', { action: 'updated', seat: populated });
  return populated;
}

export async function updateSeatStatus(id, status) {
  const update = status === 'available' ? { status, currentSerial: null } : { status };
  const seat = await Seat.findByIdAndUpdate(id, update, { new: true })
    .populate('assignedBarber', 'name photoUrl dutyStatus')
    .populate('currentSerial', 'serialNumber customerName status');

  if (!seat) throw new AppError(404, `Seat with ID "${id}" was not found`);
  emitPublicEvent('seat:updated', { action: 'status_changed', seat });
  return seat;
}

export async function deleteSeat(id) {
  const seat = await Seat.findById(id);
  if (!seat) throw new AppError(404, `Seat with ID "${id}" was not found`);

  if (seat.status === 'occupied') {
    throw new AppError(409, 'Cannot delete an occupied seat. Mark it available first.');
  }
  if (seat.assignedBarber) {
    await Barber.findByIdAndUpdate(seat.assignedBarber, { assignedSeat: null });
  }

  await seat.deleteOne();
  emitPublicEvent('seat:updated', { action: 'deleted', seatId: id });
  return { id };
}
