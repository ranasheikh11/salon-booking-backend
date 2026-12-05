import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as salonService from './salon.service.js';

export const getOverview = catchAsync(async (_req, res) => {
  const data = await salonService.getPublicOverview();
  return sendSuccess(res, { message: 'Salon overview fetched', data });
});

export const getSalon = catchAsync(async (_req, res) => {
  const data = await salonService.getOrCreateSalonSettings();
  return sendSuccess(res, { message: 'Salon settings fetched', data });
});

export const updateSalon = catchAsync(async (req, res) => {
  const data = await salonService.updateSalonSettings(req.body);
  return sendSuccess(res, { message: 'Salon settings updated', data });
});

export const updateStatus = catchAsync(async (req, res) => {
  const data = await salonService.updateSalonStatus(req.body);
  return sendSuccess(res, { message: `Salon status updated to ${data.status}`, data });
});

export const addGallery = catchAsync(async (req, res) => {
  const data = await salonService.addGalleryImage(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Gallery image added', data });
});

export const removeGallery = catchAsync(async (req, res) => {
  const data = await salonService.removeGalleryImage(decodeURIComponent(req.params.publicId));
  return sendSuccess(res, { message: 'Gallery image removed', data });
});
