import { AppError } from '../../core/errors/AppError.js';
import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as uploadService from './upload.service.js';

export const uploadImage = catchAsync(async (req, res) => {
  if (!req.file) {
    throw new AppError(400, 'Image file is required in form-data field "image"', [
      { field: 'image', message: 'Please attach an image file (JPEG, PNG, or WEBP)' },
    ]);
  }

  const data = await uploadService.uploadImageBuffer(req.file.buffer, req.query.folder);
  return sendSuccess(res, { statusCode: 201, message: 'Image uploaded successfully', data });
});

export const deleteImage = catchAsync(async (req, res) => {
  const data = await uploadService.deleteCloudinaryImage(req.body.publicId);
  return sendSuccess(res, { message: 'Image deleted successfully', data });
});
