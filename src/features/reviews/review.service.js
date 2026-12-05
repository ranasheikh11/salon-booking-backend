import { emitPublicEvent } from '../../config/socket.js';
import { AppError } from '../../core/errors/AppError.js';
import { maskPhone } from '../../core/utils/dateHelper.js';
import { Barber } from '../barbers/barber.model.js';
import { Review } from './review.model.js';

function sanitizeReview(review) {
  const obj = review.toObject ? review.toObject() : { ...review };
  if (obj.customerPhone) obj.customerPhone = maskPhone(obj.customerPhone);
  return obj;
}

async function getVisibleReviewStats() {
  const [row] = await Review.aggregate([
    { $match: { isVisible: true } },
    { $group: { _id: null, avg: { $avg: '$rating' }, total: { $sum: 1 } } },
  ]);
  if (!row || row.total === 0) {
    return { averageRating: 0, totalReviews: 0 };
  }
  return {
    averageRating: Number(row.avg.toFixed(1)),
    totalReviews: row.total,
  };
}

export async function listPublicReviews({ page = 1, limit = 6 } = {}) {
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [reviews, stats] = await Promise.all([
    Review.find({ isVisible: true })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(safeLimit)
      .populate('barber', 'name photoUrl'),
    getVisibleReviewStats(),
  ]);

  return {
    reviews: reviews.map(sanitizeReview),
    stats,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total: stats.totalReviews,
      hasMore: skip + reviews.length < stats.totalReviews,
    },
  };
}

export async function listAdminReviews() {
  return Review.find().sort({ createdAt: -1 }).populate('barber', 'name');
}

export async function createReview(payload) {
  if (payload.barber) {
    const barber = await Barber.findById(payload.barber);
    if (!barber || !barber.isActive) {
      throw new AppError(404, 'নির্বাচিত নাপিতকে পাওয়া যায়নি');
    }
  }

  const created = await Review.create(payload);
  const populated = await Review.findById(created._id).populate('barber', 'name photoUrl');
  const safe = sanitizeReview(populated);

  emitPublicEvent('review:created', safe);
  return safe;
}

export async function toggleReviewVisibility(id) {
  const review = await Review.findById(id);
  if (!review) throw new AppError(404, `Review with ID "${id}" was not found`);

  review.isVisible = !review.isVisible;
  await review.save();
  emitPublicEvent('review:updated', { id, isVisible: review.isVisible });
  return review;
}

export async function deleteReview(id) {
  const review = await Review.findById(id);
  if (!review) throw new AppError(404, `Review with ID "${id}" was not found`);

  await review.deleteOne();
  emitPublicEvent('review:updated', { id, deleted: true });
  return { id };
}
