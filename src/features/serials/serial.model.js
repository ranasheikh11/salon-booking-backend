import mongoose from 'mongoose';

const bookedServiceSchema = new mongoose.Schema(
  {
    serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const serialSchema = new mongoose.Schema(
  {
    serialNumber: { type: Number, required: true, min: 1 },
    dateKey: { type: String, required: true, index: true },
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, required: true, trim: true, index: true },
    guestCount: { type: Number, min: 1, max: 5, default: 1 },
    services: { type: [bookedServiceSchema], required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    estimatedDuration: { type: Number, required: true, min: 1 },
    preferredBarber: { type: mongoose.Schema.Types.ObjectId, ref: 'Barber', default: null },
    assignedBarber: { type: mongoose.Schema.Types.ObjectId, ref: 'Barber', default: null },
    assignedSeat: { type: mongoose.Schema.Types.ObjectId, ref: 'Seat', default: null },
    source: { type: String, enum: ['online', 'walk_in'], default: 'online' },
    status: {
      type: String,
      enum: ['waiting', 'in_seat', 'completed', 'cancelled'],
      default: 'waiting',
      index: true,
    },
    paymentMethod: {
      type: String,
      enum: ['none', 'cash', 'bkash', 'nagad'],
      default: 'none',
    },
    paidAmount: { type: Number, min: 0, default: 0 },
    isPaid: { type: Boolean, default: false },
    notes: { type: String, trim: true, default: '' },
    deviceId: { type: String, trim: true, default: '', index: true },
    clientIp: { type: String, trim: true, default: '', index: true },
    calledAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

serialSchema.index({ dateKey: 1, serialNumber: 1 }, { unique: true });

export const Serial = mongoose.model('Serial', serialSchema);
