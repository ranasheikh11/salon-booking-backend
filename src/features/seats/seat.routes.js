import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './seat.controller.js';
import { createSeatSchema, seatIdParamSchema, updateSeatSchema, updateSeatStatusSchema } from './seat.validation.js';

const router = Router();

router.get('/', controller.getSeats);
router.post('/', requireAdminAuth, validate(createSeatSchema), controller.createSeat);
router.patch('/:id', requireAdminAuth, validate(updateSeatSchema), controller.updateSeat);
router.patch('/:id/status', requireAdminAuth, validate(updateSeatStatusSchema), controller.updateStatus);
router.delete('/:id', requireAdminAuth, validate(seatIdParamSchema), controller.deleteSeat);

export default router;
