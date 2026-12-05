import { sendSuccess } from '../../core/utils/apiResponse.js';
import { catchAsync } from '../../core/utils/catchAsync.js';
import * as reviewService from './review.service.js';

export const getPublicReviews = catchAsync(async (req, res) => {
  const { page = 1, limit = 6 } = req.query;
  const data = await reviewService.listPublicReviews({ page: Number(page), limit: Number(limit) });
  return sendSuccess(res, { message: 'Reviews fetched', data });
});

export const getAdminReviews = catchAsync(async (_req, res) => {
  const data = await reviewService.listAdminReviews();
  return sendSuccess(res, { message: 'All reviews fetched', data });
});

export const createReview = catchAsync(async (req, res) => {
  const data = await reviewService.createReview(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'আপনার মূল্যবান রিভিউয়ের জন্য ধন্যবাদ!', data });
});

export const toggleReview = catchAsync(async (req, res) => {
  const data = await reviewService.toggleReviewVisibility(req.params.id);
  return sendSuccess(res, {
    message: `Review is now ${data.isVisible ? 'visible' : 'hidden'}`,
    data,
  });
});

export const deleteReview = catchAsync(async (req, res) => {
  const data = await reviewService.deleteReview(req.params.id);
  return sendSuccess(res, { message: 'Review deleted successfully', data });
});
