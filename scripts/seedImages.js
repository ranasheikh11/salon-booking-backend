import fs from 'node:fs';
import path from 'node:path';
import { uploadImageBuffer } from '../src/features/upload/upload.service.js';

const ARTIFACT_DIR = 'C:/Users/jasmi/.gemini/antigravity/brain/d0e579d5-d11c-4b60-8b4a-e154076366f9';
const UA = 'SalonBookingDemoSeeder/1.0 (dev@localhost)';

async function uploadLocal(fileName, folder) {
  const buffer = fs.readFileSync(path.join(ARTIFACT_DIR, fileName));
  return uploadImageBuffer(buffer, folder);
}

async function uploadRemote(url, folder) {
  const res = await fetch(url, { headers: { 'User-Agent': UA } });
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`);
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) {
    throw new Error(`Expected image from ${url}, got ${contentType}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());
  return uploadImageBuffer(buffer, folder);
}

export async function uploadAllSeedImages() {
  const [
    salonCover,
    galleryChairs,
    galleryLounge,
    barber1,
    barber2,
    barber3,
    svcHaircut,
    svcBeard,
    svcFacial,
    svcWash,
  ] = await Promise.all([
    uploadRemote('https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Caleb%27s_Chop_Shop.jpg/960px-Caleb%27s_Chop_Shop.jpg', 'salon'),
    uploadRemote('https://upload.wikimedia.org/wikipedia/commons/b/b2/Hair_Salon_Stations.jpg', 'salon'),
    uploadRemote('https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Inside_the_Hair_Salon_%285577833869%29.jpg/960px-Inside_the_Hair_Salon_%285577833869%29.jpg', 'salon'),
    uploadRemote('https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Bengali_Barber.jpg/960px-Bengali_Barber.jpg', 'barbers'),
    uploadRemote('https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7b/Barbershop_In_Iran_-_Barber%2C_Hairdresser_20.jpg/960px-Barbershop_In_Iran_-_Barber%2C_Hairdresser_20.jpg', 'barbers'),
    uploadRemote('https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Barbershop_haircutting_session_%2851209426512%29.jpg/960px-Barbershop_haircutting_session_%2851209426512%29.jpg', 'barbers'),
    uploadLocal('service_haircut_1796394018128.jpg', 'services'),
    uploadLocal('service_beard_1796394035526.jpg', 'services'),
    uploadLocal('service_facial_1796394049613.jpg', 'services'),
    uploadRemote('https://upload.wikimedia.org/wikipedia/commons/6/6f/Backwards_salon_hair_wash.jpg', 'services'),
  ]);

  return {
    salonCover,
    gallery: [
      { url: salonCover.url, publicId: salonCover.publicId, caption: 'প্রিমিয়াম স্টাইলিং স্টেশন' },
      { url: galleryChairs.url, publicId: galleryChairs.publicId, caption: 'পরিচ্ছন্ন সিট ও আয়না' },
      { url: galleryLounge.url, publicId: galleryLounge.publicId, caption: 'আরামদায়ক ওয়েটিং স্পেস' },
    ],
    barbers: [barber1, barber2, barber3],
    services: { svcHaircut, svcBeard, svcFacial, svcWash },
  };
}
