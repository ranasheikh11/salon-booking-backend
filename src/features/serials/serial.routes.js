import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { bookingRateLimiter } from '../../core/middlewares/rateLimit.middleware.js';
import { verifyTurnstile } from '../../core/middlewares/turnstile.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './serial.controller.js';
import {
  bookOnlineSerialSchema,
  listSerialsQuerySchema,
  summaryQuerySchema,
  trackPhoneParamSchema,
  updateSerialStatusSchema,
  walkInSerialSchema,
} from './serial.validation.js';

const router = Router();

router.post('/book', bookingRateLimiter, validate(bookOnlineSerialSchema), verifyTurnstile, controller.bookOnline);
router.get('/track/:phone', validate(trackPhoneParamSchema), controller.trackByPhone);
router.get('/live', controller.getLiveQueue);

router.get('/', requireAdminAuth, validate(listSerialsQuerySchema), controller.listSerials);
router.get('/summary', requireAdminAuth, validate(summaryQuerySchema), controller.getSummary);
router.post('/walk-in', requireAdminAuth, validate(walkInSerialSchema), controller.addWalkIn);
router.patch('/:id/status', requireAdminAuth, validate(updateSerialStatusSchema), controller.updateStatus);
router.post('/reset-day', requireAdminAuth, controller.resetDay);

export default router;
