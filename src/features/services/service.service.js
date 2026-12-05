import { AppError } from '../../core/errors/AppError.js';
import { deleteCloudinaryImage } from '../upload/upload.service.js';
import { Service } from './service.model.js';

export async function listServices({ includeInactive = false, category } = {}) {
  const filter = includeInactive ? {} : { isActive: true };
  if (category) filter.category = category;
  return Service.find(filter).sort({ category: 1, price: 1 });
}

export async function createService(payload) {
  return Service.create(payload);
}

export async function updateService(id, payload) {
  const service = await Service.findById(id);
  if (!service) throw new AppError(404, `Service with ID "${id}" was not found`);

  if (payload.imagePublicId && service.imagePublicId && payload.imagePublicId !== service.imagePublicId) {
    await deleteCloudinaryImage(service.imagePublicId).catch(() => null);
  }

  Object.assign(service, payload);
  await service.save();
  return service;
}

export async function toggleService(id) {
  const service = await Service.findById(id);
  if (!service) throw new AppError(404, `Service with ID "${id}" was not found`);

  service.isActive = !service.isActive;
  await service.save();
  return service;
}

export async function deleteService(id) {
  const service = await Service.findById(id);
  if (!service) throw new AppError(404, `Service with ID "${id}" was not found`);

  if (service.imagePublicId) {
    await deleteCloudinaryImage(service.imagePublicId).catch(() => null);
  }

  await service.deleteOne();
  return { id };
}
