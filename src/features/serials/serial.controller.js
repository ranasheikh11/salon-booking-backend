import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as serialAdminService from './serial.admin.service.js';
import * as serialReportService from './serial.report.service.js';
import * as serialService from './serial.service.js';

export const bookOnline = catchAsync(async (req, res) => {
  const deviceId = String(req.headers['x-device-id'] || '').trim().slice(0, 80);
  const clientIp = String(req.ip || '').trim().slice(0, 64);
  const data = await serialService.bookOnlineSerial(req.body, { deviceId, clientIp });
  return sendSuccess(res, { statusCode: 201, message: `Serial #${data.serialNumber} booked successfully`, data });
});

export const trackByPhone = catchAsync(async (req, res) => {
  const data = await serialService.trackSerialByPhone(req.params.phone);
  return sendSuccess(res, { message: 'Serial status fetched', data });
});

export const getLiveQueue = catchAsync(async (_req, res) => {
  const data = await serialService.getLiveQueue();
  return sendSuccess(res, { message: 'Live queue fetched', data });
});

export const listSerials = catchAsync(async (req, res) => {
  const data = await serialAdminService.listSerialsForAdmin(req.query);
  return sendSuccess(res, { message: 'Serials fetched', data });
});

export const addWalkIn = catchAsync(async (req, res) => {
  const data = await serialAdminService.createWalkInSerial(req.body);
  return sendSuccess(res, { statusCode: 201, message: `Walk-in serial #${data.serialNumber} created`, data });
});

export const updateStatus = catchAsync(async (req, res) => {
  const data = await serialAdminService.updateSerialStatus(req.params.id, req.body);
  return sendSuccess(res, { message: `Serial #${data.serialNumber} marked as ${data.status}`, data });
});

export const resetDay = catchAsync(async (_req, res) => {
  const data = await serialReportService.resetDailySerials();
  return sendSuccess(res, { message: 'Daily serial counter reset to #1', data });
});

export const getSummary = catchAsync(async (req, res) => {
  const data = await serialReportService.getDailySummary(req.query.dateKey);
  return sendSuccess(res, { message: 'Daily summary fetched', data });
});
