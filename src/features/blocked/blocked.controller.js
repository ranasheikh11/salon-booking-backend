import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as blockedService from './blocked.service.js';

export const listBlocked = catchAsync(async (_req, res) => {
  const data = await blockedService.listBlockedContacts();
  return sendSuccess(res, { message: 'Blocked list fetched', data });
});

export const blockFromSerial = catchAsync(async (req, res) => {
  const data = await blockedService.blockFromSerial(req.params.serialId, req.body?.reason);
  return sendSuccess(res, { statusCode: 201, message: 'কাস্টমার নম্বর/ডিভাইস ব্লক করা হয়েছে', data });
});

export const unblock = catchAsync(async (req, res) => {
  const data = await blockedService.unblockContact(req.params.id);
  return sendSuccess(res, { message: 'আনব্লক করা হয়েছে', data });
});
