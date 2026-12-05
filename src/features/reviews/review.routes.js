import { Router } from 'express';
import { requireAdminAuth } from '../../core/middlewares/auth.middleware.js';
import { bookingRateLimiter } from '../../core/middlewares/rateLimit.middleware.js';
import { validate } from '../../core/middlewares/validate.middleware.js';
import * as controller from './review.controller.js';
import { createReviewSchema, listPublicReviewsSchema, reviewIdParamSchema } from './review.validation.js';

const router = Router();

router.get('/', validate(listPublicReviewsSchema), controller.getPublicReviews);
router.post('/', bookingRateLimiter, validate(createReviewSchema), controller.createReview);

router.get('/admin', requireAdminAuth, controller.getAdminReviews);
router.patch('/:id/toggle', requireAdminAuth, validate(reviewIdParamSchema), controller.toggleReview);
router.delete('/:id', requireAdminAuth, validate(reviewIdParamSchema), controller.deleteReview);

export default router;
