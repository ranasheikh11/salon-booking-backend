import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './salon.controller.js';
import {
  addGallerySchema,
  removeGallerySchema,
  updateSalonSchema,
  updateSalonStatusSchema,
} from './salon.validation.js';

const router = Router();

router.get('/overview', controller.getOverview);
router.get('/', controller.getSalon);
router.patch('/', requireAdminAuth, validate(updateSalonSchema), controller.updateSalon);
router.patch('/status', requireAdminAuth, validate(updateSalonStatusSchema), controller.updateStatus);
router.post('/gallery', requireAdminAuth, validate(addGallerySchema), controller.addGallery);
router.delete('/gallery/:publicId(*)', requireAdminAuth, validate(removeGallerySchema), controller.removeGallery);

export default router;
