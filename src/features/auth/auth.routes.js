import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './auth.controller.js';
import { changePasswordSchema, fcmTokenSchema, loginSchema } from './auth.validation.js';

const router = Router();

router.post('/login', validate(loginSchema), controller.login);
router.get('/me', requireAdminAuth, controller.getProfile);
router.patch('/change-password', requireAdminAuth, validate(changePasswordSchema), controller.changePassword);
router.post('/fcm-token', requireAdminAuth, validate(fcmTokenSchema), controller.addFcmToken);
router.delete('/fcm-token', requireAdminAuth, validate(fcmTokenSchema), controller.deleteFcmToken);

export default router;
