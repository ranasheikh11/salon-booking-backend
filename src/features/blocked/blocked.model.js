import mongoose from 'mongoose';

const blockedContactSchema = new mongoose.Schema(
  {
    phone: { type: String, trim: true, default: '', index: true },
    deviceId: { type: String, trim: true, default: '', index: true },
    reason: { type: String, trim: true, default: 'ভুয়া সিরিয়াল / No-Show' },
  },
  { timestamps: true }
);

export const BlockedContact = mongoose.model('BlockedContact', blockedContactSchema);
