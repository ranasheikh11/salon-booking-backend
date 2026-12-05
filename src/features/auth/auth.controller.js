import { catchAsync } from '../../core/utils/catchAsync.js';
import { sendSuccess } from '../../core/utils/apiResponse.js';
import * as authService from './auth.service.js';

export const login = catchAsync(async (req, res) => {
  const result = await authService.loginAdmin(req.body);
  return sendSuccess(res, { message: 'Admin logged in successfully', data: result });
});

export const getProfile = catchAsync(async (req, res) => {
  return sendSuccess(res, { message: 'Admin profile fetched', data: req.admin });
});

export const changePassword = catchAsync(async (req, res) => {
  await authService.changeAdminPassword(req.admin._id, req.body);
  return sendSuccess(res, { message: 'Password updated successfully' });
});

export const addFcmToken = catchAsync(async (req, res) => {
  await authService.registerFcmToken(req.admin._id, req.body.token);
  return sendSuccess(res, { message: 'FCM token registered successfully' });
});

export const deleteFcmToken = catchAsync(async (req, res) => {
  await authService.removeFcmToken(req.admin._id, req.body.token);
  return sendSuccess(res, { message: 'FCM token removed successfully' });
});
