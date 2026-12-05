import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, trim: true, default: '' },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    barber: { type: mongoose.Schema.Types.ObjectId, ref: 'Barber', default: null },
    serviceName: { type: String, trim: true, default: '' },
    isVisible: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model('Review', reviewSchema);
