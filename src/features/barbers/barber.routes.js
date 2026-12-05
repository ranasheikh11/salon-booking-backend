import { Router } from 'express';
import { optionalAdminAuth, requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './barber.controller.js';
import {
  barberIdParamSchema,
  createBarberSchema,
  listBarbersQuerySchema,
  updateBarberDutySchema,
  updateBarberSchema,
} from './barber.validation.js';

const router = Router();

router.get('/', optionalAdminAuth, validate(listBarbersQuerySchema), controller.getBarbers);
router.get('/:id', validate(barberIdParamSchema), controller.getBarber);
router.post('/', requireAdminAuth, validate(createBarberSchema), controller.createBarber);
router.patch('/:id', requireAdminAuth, validate(updateBarberSchema), controller.updateBarber);
router.patch('/:id/duty-status', requireAdminAuth, validate(updateBarberDutySchema), controller.updateDutyStatus);
router.delete('/:id', requireAdminAuth, validate(barberIdParamSchema), controller.deleteBarber);

export default router;
