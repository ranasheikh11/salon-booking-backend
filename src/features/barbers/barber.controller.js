import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as barberService from './barber.service.js';

export const getBarbers = catchAsync(async (req, res) => {
  const includeInactive = Boolean(req.admin && req.query.includeInactive === 'true');
  const data = await barberService.listBarbers({ includeInactive });
  return sendSuccess(res, { message: 'Barbers fetched', data });
});

export const getBarber = catchAsync(async (req, res) => {
  const data = await barberService.getBarberById(req.params.id);
  return sendSuccess(res, { message: 'Barber details fetched', data });
});

export const createBarber = catchAsync(async (req, res) => {
  const data = await barberService.createBarber(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Barber added successfully', data });
});

export const updateBarber = catchAsync(async (req, res) => {
  const data = await barberService.updateBarber(req.params.id, req.body);
  return sendSuccess(res, { message: 'Barber updated successfully', data });
});

export const updateDutyStatus = catchAsync(async (req, res) => {
  const data = await barberService.updateBarberDutyStatus(req.params.id, req.body.dutyStatus);
  return sendSuccess(res, { message: `Barber status updated to ${data.dutyStatus}`, data });
});

export const deleteBarber = catchAsync(async (req, res) => {
  const data = await barberService.deleteBarber(req.params.id);
  return sendSuccess(res, { message: 'Barber deleted successfully', data });
});
