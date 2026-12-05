import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema(
  {
    seatNumber: { type: Number, required: true, unique: true, min: 1 },
    label: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['available', 'occupied', 'maintenance'],
      default: 'available',
    },
    assignedBarber: { type: mongoose.Schema.Types.ObjectId, ref: 'Barber', default: null },
    currentSerial: { type: mongoose.Schema.Types.ObjectId, ref: 'Serial', default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Seat = mongoose.model('Seat', seatSchema);
