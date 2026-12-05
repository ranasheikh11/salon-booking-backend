import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as seatService from './seat.service.js';

export const getSeats = catchAsync(async (_req, res) => {
  const data = await seatService.listSeats();
  return sendSuccess(res, { message: 'Seats fetched', data });
});

export const createSeat = catchAsync(async (req, res) => {
  const data = await seatService.createSeat(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Seat added successfully', data });
});

export const updateSeat = catchAsync(async (req, res) => {
  const data = await seatService.updateSeat(req.params.id, req.body);
  return sendSuccess(res, { message: 'Seat updated successfully', data });
});

export const updateStatus = catchAsync(async (req, res) => {
  const data = await seatService.updateSeatStatus(req.params.id, req.body.status);
  return sendSuccess(res, { message: `Seat status updated to ${data.status}`, data });
});

export const deleteSeat = catchAsync(async (req, res) => {
  const data = await seatService.deleteSeat(req.params.id);
  return sendSuccess(res, { message: 'Seat deleted successfully', data });
});
