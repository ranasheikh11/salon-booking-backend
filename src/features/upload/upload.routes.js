import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { uploadImageMiddleware } from '../../core/middlewares/upload.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './upload.controller.js';
import { deleteImageSchema, uploadQuerySchema } from './upload.validation.js';

const router = Router();

router.post(
  '/image',
  requireAdminAuth,
  validate(uploadQuerySchema),
  uploadImageMiddleware.single('image'),
  controller.uploadImage
);

router.delete('/image', requireAdminAuth, validate(deleteImageSchema), controller.deleteImage);

export default router;
