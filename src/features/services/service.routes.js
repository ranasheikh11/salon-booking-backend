import { Router } from 'express';
import { optionalAdminAuth, requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './service.controller.js';
import {
  createServiceSchema,
  listServicesQuerySchema,
  serviceIdParamSchema,
  updateServiceSchema,
} from './service.validation.js';

const router = Router();

router.get('/', optionalAdminAuth, validate(listServicesQuerySchema), controller.getServices);
router.post('/', requireAdminAuth, validate(createServiceSchema), controller.createService);
router.patch('/:id', requireAdminAuth, validate(updateServiceSchema), controller.updateService);
router.patch('/:id/toggle', requireAdminAuth, validate(serviceIdParamSchema), controller.toggleService);
router.delete('/:id', requireAdminAuth, validate(serviceIdParamSchema), controller.deleteService);

export default router;
