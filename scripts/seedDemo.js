import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { getDhakaDateKey } from '../src/core/utils/dateHelper.js';
import { seedInitialData } from '../src/core/utils/seedAdmin.js';
import { Barber } from '../src/features/barbers/barber.model.js';
import { SalonSettings } from '../src/features/salon/salon.model.js';
import { Seat } from '../src/features/seats/seat.model.js';
import { Serial } from '../src/features/serials/serial.model.js';
import { Service } from '../src/features/services/service.model.js';
import { DEMO_SALON_INFO, buildDemoBarbers, buildDemoServices } from './seedDemoData.js';
import { seedDemoReviews } from './seedDemoReviews.js';
import { uploadAllSeedImages } from './seedImages.js';

async function runSeed() {
  await connectDB();
  await seedInitialData();

  console.log('Uploading demo images directly to Cloudinary...');
  const images = await uploadAllSeedImages();
  const today = getDhakaDateKey();

  await Promise.all([
    Barber.deleteMany({}),
    Seat.deleteMany({}),
    Service.deleteMany({}),
    Serial.deleteMany({ dateKey: today }),
  ]);

  const barbers = await Barber.insertMany(buildDemoBarbers(images));
  const seats = await Seat.insertMany([
    { seatNumber: 1, label: 'সিট ১', status: 'available', assignedBarber: barbers[0]._id },
    { seatNumber: 2, label: 'সিট ২', status: 'available', assignedBarber: barbers[1]._id },
    { seatNumber: 3, label: 'সিট ৩', status: 'occupied', assignedBarber: barbers[2]._id },
  ]);

  await Promise.all(
    barbers.map((barber, idx) =>
      Barber.findByIdAndUpdate(barber._id, { assignedSeat: seats[idx]._id })
    )
  );

  const services = await Service.insertMany(buildDemoServices(images));
  const serials = await Serial.insertMany([
    {
      serialNumber: 1,
      dateKey: today,
      customerName: 'মাহমুদুল হাসান',
      customerPhone: '01715001122',
      services: [
        {
          serviceId: services[3]._id,
          name: services[3].name,
          price: services[3].price,
          durationMinutes: services[3].durationMinutes,
        },
      ],
      totalAmount: services[3].price,
      estimatedDuration: services[3].durationMinutes,
      assignedBarber: barbers[2]._id,
      assignedSeat: seats[2]._id,
      source: 'online',
      status: 'in_seat',
      calledAt: new Date(),
    },
    {
      serialNumber: 2,
      dateKey: today,
      customerName: 'তানভীর রহমান',
      customerPhone: '01816002233',
      services: [
        {
          serviceId: services[0]._id,
          name: services[0].name,
          price: services[0].price,
          durationMinutes: services[0].durationMinutes,
        },
      ],
      totalAmount: services[0].price,
      estimatedDuration: services[0].durationMinutes,
      preferredBarber: barbers[0]._id,
      source: 'online',
      status: 'waiting',
    },
  ]);

  await Seat.findByIdAndUpdate(seats[2]._id, { currentSerial: serials[0]._id });

  await SalonSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $set: {
        ...DEMO_SALON_INFO,
        coverUrl: images.salonCover.url,
        coverPublicId: images.salonCover.publicId,
        gallery: images.gallery,
        currentDateKey: today,
        lastSerialNumber: 2,
      },
    },
    { upsert: true }
  );

  const reviewCount = await seedDemoReviews();
  console.log(`Seed complete: ${barbers.length} barbers, ${seats.length} seats, ${services.length} services, ${serials.length} serials, ${reviewCount} reviews`);
  await mongoose.disconnect();
}

runSeed().catch(async (err) => {
  console.error('Seed failed:', err);
  await mongoose.disconnect().catch(() => null);
  process.exit(1);
});
