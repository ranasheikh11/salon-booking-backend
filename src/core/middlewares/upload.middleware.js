import multer from 'multer';
import { AppError } from '../errors/AppError.js';

const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/jpg']);

export const uploadImageMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(400, 'Invalid file type. Only JPEG, PNG, and WEBP images are allowed.', [
          { field: 'image', message: `Unsupported MIME type: ${file.mimetype}` },
        ])
      );
    }
    return cb(null, true);
  },
});
