import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './blocked.controller.js';
import { blockFromSerialSchema, unblockParamSchema } from './blocked.validation.js';

const router = Router();
router.use(requireAdminAuth);

router.get('/', controller.listBlocked);
router.post('/from-serial/:serialId', validate(blockFromSerialSchema), controller.blockFromSerial);
router.delete('/:id', validate(unblockParamSchema), controller.unblock);

export default router;
