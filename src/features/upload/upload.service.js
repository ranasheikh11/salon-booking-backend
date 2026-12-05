import { cloudinary, hasCloudinaryConfig } from '../../config/cloudinary.js';
import { AppError } from '../../core/errors/AppError.js';

export async function uploadImageBuffer(buffer, folder = 'general') {
  if (!hasCloudinaryConfig) {
    throw new AppError(503, 'Cloudinary is not configured on the server');
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `salon-booking/${folder}`,
        resource_type: 'image',
        transformation: [{ quality: 'auto', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) {
          return reject(new AppError(502, `Cloudinary upload failed: ${error.message}`));
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
        });
      }
    );

    stream.end(buffer);
  });
}

export async function deleteCloudinaryImage(publicId) {
  if (!hasCloudinaryConfig) {
    throw new AppError(503, 'Cloudinary is not configured on the server');
  }

  const result = await cloudinary.uploader.destroy(publicId);
  if (result.result !== 'ok' && result.result !== 'not found') {
    throw new AppError(502, `Cloudinary delete failed: ${result.result}`);
  }

  return { publicId, result: result.result };
}
