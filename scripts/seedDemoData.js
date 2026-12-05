export { DEMO_SALON_INFO } from './seedSalonInfo.js';

export function buildDemoBarbers(images) {
  return [
    {
      name: 'কামরুল হাসান',
      phone: '01711001101',
      specialty: 'স্কিন ফেড ও ক্লাসিক হেয়ার কাট',
      experienceYears: 6,
      bio: 'মডার্ন ফেড, সিজার কাট ও ক্লিন স্টাইলিংয়ে অভিজ্ঞ।',
      photoUrl: images.barbers[0].url,
      photoPublicId: images.barbers[0].publicId,
      dutyStatus: 'available',
    },
    {
      name: 'তারিকুল ইসলাম',
      phone: '01711001102',
      specialty: 'দাড়ি সেট ও হট-টাওয়েল শেভ',
      experienceYears: 4,
      bio: 'নিখুঁত দাড়ি শেপিং ও আরামদায়ক শেভিংয়ের জন্য পরিচিত।',
      photoUrl: images.barbers[1].url,
      photoPublicId: images.barbers[1].publicId,
      dutyStatus: 'available',
    },
    {
      name: 'সজীব আহমেদ',
      phone: '01711001103',
      specialty: 'ফেসিয়াল, হেয়ার কালার ও গ্রুমিং',
      experienceYears: 5,
      bio: 'চারকোল ফেসিয়াল, হেয়ার কেয়ার ও সম্পূর্ণ গ্রুমিং প্যাকেজে দক্ষ।',
      photoUrl: images.barbers[2].url,
      photoPublicId: images.barbers[2].publicId,
      dutyStatus: 'busy',
    },
  ];
}

export function buildDemoServices(images) {
  const { svcHaircut, svcBeard, svcFacial, svcWash } = images.services;
  return [
    {
      name: 'ক্লাসিক হেয়ার কাট',
      category: 'চুল',
      price: 150,
      durationMinutes: 25,
      description: 'মুখের গড়ন অনুযায়ী পরিচ্ছন্ন কাঁচি ও মেশিন কাট।',
      imageUrl: svcHaircut.url,
      imagePublicId: svcHaircut.publicId,
    },
    {
      name: 'স্কিন ফেড / মডার্ন কাট',
      category: 'চুল',
      price: 220,
      durationMinutes: 35,
      description: 'ক্লিন জিরো-ফেড বা টেপার ব্লেন্ড সাথে রেজর ফিনিশ।',
      imageUrl: svcHaircut.url,
      imagePublicId: svcHaircut.publicId,
    },
    {
      name: 'দাড়ি সেট ও লাইন-আপ',
      category: 'দাড়ি',
      price: 100,
      durationMinutes: 15,
      description: 'শার্প দাড়ি শেপিং ও কন্ডিশনিং অয়েল ফিনিশ।',
      imageUrl: svcBeard.url,
      imagePublicId: svcBeard.publicId,
    },
    {
      name: 'হেয়ার কাট + দাড়ি কম্বো',
      category: 'কম্বো',
      price: 230,
      durationMinutes: 35,
      description: 'একসাথে চুল কাটা ও দাড়ি সেটের সাশ্রয়ী প্যাকেজ।',
      imageUrl: svcBeard.url,
      imagePublicId: svcBeard.publicId,
    },
    {
      name: 'চারকোল / হার্বাল ফেসিয়াল',
      category: 'ফেসিয়াল',
      price: 450,
      durationMinutes: 40,
      description: 'ডিপ পোর ক্লিনজিং, স্টিম, স্ক্রাব ও সুদিং মাস্ক।',
      imageUrl: svcFacial.url,
      imagePublicId: svcFacial.publicId,
    },
    {
      name: 'মাথা ম্যাসাজ ও হেয়ার ওয়াশ',
      category: 'কেয়ার',
      price: 120,
      durationMinutes: 15,
      description: 'শ্যাম্পু ওয়াশ ও আরামদায়ক হেড ম্যাসাজ।',
      imageUrl: svcWash.url,
      imagePublicId: svcWash.publicId,
    },
  ];
}
