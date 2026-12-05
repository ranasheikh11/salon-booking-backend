import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { Admin } from '../../features/auth/auth.model.js';
import { SalonSettings } from '../../features/salon/salon.model.js';
import { getDhakaDateKey } from './dateHelper.js';

const DEFAULT_SCHEDULE = [
  { day: 'Saturday', isOpen: true, openTime: '09:00 AM', closeTime: '10:00 PM' },
  { day: 'Sunday', isOpen: true, openTime: '09:00 AM', closeTime: '10:00 PM' },
  { day: 'Monday', isOpen: false, openTime: '09:00 AM', closeTime: '10:00 PM' },
  { day: 'Tuesday', isOpen: true, openTime: '09:00 AM', closeTime: '10:00 PM' },
  { day: 'Wednesday', isOpen: true, openTime: '09:00 AM', closeTime: '10:00 PM' },
  { day: 'Thursday', isOpen: true, openTime: '09:00 AM', closeTime: '10:00 PM' },
  { day: 'Friday', isOpen: true, openTime: '02:00 PM', closeTime: '10:30 PM' },
];

export async function seedInitialData() {
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    const passwordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
    await Admin.create({
      name: env.ADMIN_NAME,
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash,
      role: 'owner',
    });
    console.log(`Default admin seeded (${env.ADMIN_EMAIL})`);
  }

  const settings = await SalonSettings.findOne({ key: 'default' });
  if (!settings) {
    await SalonSettings.create({
      key: 'default',
      currentDateKey: getDhakaDateKey(),
      schedule: DEFAULT_SCHEDULE,
    });
    console.log('Default salon settings seeded');
  }
}
