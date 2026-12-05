import { Barber } from '../src/features/barbers/barber.model.js';
import { Review } from '../src/features/reviews/review.model.js';

export async function seedDemoReviews() {
  const existing = await Review.countDocuments();
  if (existing > 0) return existing;

  const barbers = await Barber.find().sort({ createdAt: 1 });
  const docs = [
    {
      customerName: 'আরিফুল ইসলাম',
      rating: 5,
      comment: 'আগে থেকে সিরিয়াল নিয়ে যাওয়ায় একদমই অপেক্ষা করতে হয়নি। কামরুল ভাইয়ের স্কিন ফেড কাট দারুণ হয়েছে।',
      barber: barbers[0]?._id || null,
      serviceName: 'স্কিন ফেড / মডার্ন কাট',
    },
    {
      customerName: 'মাহফুজুর রহমান',
      rating: 5,
      comment: 'দোকানের ভেতরটা খুব পরিচ্ছন্ন ও এসি থাকায় আরামদায়ক। দাড়ি সেট একদম মনের মতো করেছে।',
      barber: barbers[1]?._id || null,
      serviceName: 'দাড়ি সেট ও লাইন-আপ',
    },
    {
      customerName: 'রাশেদুল করিম',
      rating: 4,
      comment: 'সার্ভিস ও ব্যবহার দুটোই ভালো। অনলাইনে সিরিয়াল আপডেট দেখা যাওয়ায় সময় অনেক বাঁচে।',
      barber: barbers[2]?._id || null,
      serviceName: 'হেয়ার কাট + দাড়ি কম্বো',
    },
  ];

  const inserted = await Review.insertMany(docs);
  return inserted.length;
}
