import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as serviceLogic from './service.service.js';

export const getServices = catchAsync(async (req, res) => {
  const includeInactive = Boolean(req.admin && req.query.includeInactive === 'true');
  const data = await serviceLogic.listServices({
    includeInactive,
    category: req.query.category,
  });
  return sendSuccess(res, { message: 'Services fetched', data });
});

export const createService = catchAsync(async (req, res) => {
  const data = await serviceLogic.createService(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Service created successfully', data });
});

export const updateService = catchAsync(async (req, res) => {
  const data = await serviceLogic.updateService(req.params.id, req.body);
  return sendSuccess(res, { message: 'Service updated successfully', data });
});

export const toggleService = catchAsync(async (req, res) => {
  const data = await serviceLogic.toggleService(req.params.id);
  return sendSuccess(res, {
    message: `Service is now ${data.isActive ? 'active' : 'inactive'}`,
    data,
  });
});

export const deleteService = catchAsync(async (req, res) => {
  const data = await serviceLogic.deleteService(req.params.id);
  return sendSuccess(res, { message: 'Service deleted successfully', data });
});
