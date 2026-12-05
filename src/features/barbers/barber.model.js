import mongoose from 'mongoose';

const barberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    specialty: { type: String, trim: true, default: 'Haircut & Beard' },
    experienceYears: { type: Number, min: 0, default: 1 },
    bio: { type: String, trim: true, default: '' },
    photoUrl: { type: String, default: '' },
    photoPublicId: { type: String, default: '' },
    dutyStatus: {
      type: String,
      enum: ['available', 'busy', 'off_today'],
      default: 'available',
    },
    assignedSeat: { type: mongoose.Schema.Types.ObjectId, ref: 'Seat', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Barber = mongoose.model('Barber', barberSchema);
