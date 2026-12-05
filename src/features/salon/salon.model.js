import mongoose from 'mongoose';

const scheduleItemSchema = new mongoose.Schema(
  {
    day: { type: String, required: true },
    isOpen: { type: Boolean, default: true },
    openTime: { type: String, default: '09:00 AM' },
    closeTime: { type: String, default: '10:00 PM' },
  },
  { _id: false }
);

const galleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    caption: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

const whyChooseUsSchema = new mongoose.Schema(
  {
    badge: { type: String, trim: true, default: 'আমাদের বৈশিষ্ট্য' },
    title: { type: String, trim: true, default: 'কেন আমাদের বেছে নেবেন' },
    description: {
      type: String,
      trim: true,
      default: 'পরিচ্ছন্ন পরিবেশ, নিখুঁত হাতের কাজ এবং কাস্টমারের সময়ের মূল্যেই আমাদের পরিচিতি।',
    },
    highlights: {
      type: [String],
      default: [
        'প্রতিবার ব্যবহারের আগে সব যন্ত্রপাতি জীবাণুমুক্ত করা হয়',
        'লাইভ সিট দেখে ঘরে বসেই সিরিয়াল — অযথা অপেক্ষা নয়',
        'অভিজ্ঞ স্টাইলিস্টের হাতে মুখের গড়ন অনুযায়ী নিখুঁত ফিনিশ',
      ],
    },
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    quoteTitle: { type: String, trim: true, default: 'শুধু হেয়ার কাট নয় —' },
    quoteHighlight: { type: String, trim: true, default: 'এটি আপনার পার্সোনাল স্টাইল।' },
  },
  { _id: false }
);

const footerSchema = new mongoose.Schema(
  {
    aboutText: {
      type: String,
      trim: true,
      default: 'আধুনিক গ্রুমিং স্টুডিও — লাইভ সিট দেখে সহজে সিরিয়াল নিন কোনো অপেক্ষা ছাড়াই।',
    },
    openingSummary: { type: String, trim: true, default: 'শনি–বৃহঃ সকাল ৯:৩০ – রাত ১০:০০' },
    email: { type: String, trim: true, default: '' },
    whatsapp: { type: String, trim: true, default: '' },
    facebookUrl: { type: String, trim: true, default: '' },
    instagramUrl: { type: String, trim: true, default: '' },
    tiktokUrl: { type: String, trim: true, default: '' },
    copyrightText: { type: String, trim: true, default: '© ২০২৬ সর্বস্বত্ব সংরক্ষিত' },
    developerNote: { type: String, trim: true, default: 'রিয়েল-টাইম লাইভ সিরিয়াল সিস্টেম' },
  },
  { _id: false }
);

const salonSettingsSchema = new mongoose.Schema(
  {
    key: { type: String, unique: true, default: 'default' },
    name: { type: String, required: true, trim: true, default: 'ঢাকা গ্রুমিং স্টুডিও' },
    tagline: { type: String, trim: true, default: 'পরিচ্ছন্ন হেয়ার কাট ও লাইভ সিরিয়াল' },
    phone: { type: String, trim: true, default: '01700000000' },
    address: { type: String, trim: true, default: 'ঢাকা, বাংলাদেশ' },
    mapUrl: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['open', 'break', 'closed'], default: 'open' },
    breakNote: { type: String, trim: true, default: '' },
    logoUrl: { type: String, default: '' },
    logoPublicId: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    coverPublicId: { type: String, default: '' },
    gallery: { type: [galleryItemSchema], default: [] },
    whyChooseUs: { type: whyChooseUsSchema, default: () => ({}) },
    styleShowcase: {
      title: { type: String, trim: true, default: 'স্টাইল ও গ্যালারি' },
      subtitle: { type: String, trim: true, default: 'প্রতিটি হেয়ার কাটেই থাকে নিখুঁত গল্প — আপনার পছন্দের লুক দেখে নিন' },
    },
    footer: { type: footerSchema, default: () => ({}) },
    schedule: { type: [scheduleItemSchema], default: [] },
    facilities: { type: [String], default: ['এসি (AC)', 'ফ্রি ওয়াই-ফাই', 'ওয়েটিং সোফা'] },
    currentDateKey: { type: String, default: '' },
    lastSerialNumber: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SalonSettings = mongoose.model('SalonSettings', salonSettingsSchema);
