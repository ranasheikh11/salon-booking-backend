import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { initFirebase } from '../src/config/firebase.js';
import { initSocket } from '../src/config/socket.js';
import { seedInitialData } from '../src/core/utils/seedAdmin.js';
import { Barber } from '../src/features/barbers/barber.model.js';
import { Review } from '../src/features/reviews/review.model.js';
import { SalonSettings } from '../src/features/salon/salon.model.js';
import { Seat } from '../src/features/seats/seat.model.js';
import { Serial } from '../src/features/serials/serial.model.js';
import { Service } from '../src/features/services/service.model.js';

let server;
let baseUrl;
let token;
let barberId;
let seatId;
let serviceId;
let onlineSerialId;
let walkInSerialId;
let reviewId;
let origSalon;

const PNG_1X1_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function api(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (token && !headers.Authorization) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
    body: options.body && !(options.body instanceof FormData) ? JSON.stringify(options.body) : options.body,
  });
  const json = await res.json();
  return { status: res.status, json };
}

test.before(async () => {
  env.NODE_ENV = 'test';
  await connectDB();
  await seedInitialData();
  origSalon = await SalonSettings.findOne({ key: 'default' }).lean();
  initFirebase();
  const app = createApp();
  server = http.createServer(app);
  initSocket(server);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(async () => {
  await Serial.deleteMany({ _id: { $in: [onlineSerialId, walkInSerialId].filter(Boolean) } });
  if (seatId) await Seat.findByIdAndDelete(seatId);
  if (barberId) await Barber.findByIdAndDelete(barberId);
  if (serviceId) await Service.findByIdAndDelete(serviceId);
  if (reviewId) await Review.findByIdAndDelete(reviewId);
  await SalonSettings.findOneAndUpdate(
    { key: 'default' },
    {
      $set: {
        lastSerialNumber: origSalon?.lastSerialNumber ?? 0,
        tagline: origSalon?.tagline || 'পরিচ্ছন্ন হেয়ার কাট, দাড়ি সেট ও কোনো অপেক্ষা ছাড়াই সিরিয়াল',
        whyChooseUs: origSalon?.whyChooseUs,
        styleShowcase: origSalon?.styleShowcase,
        footer: origSalon?.footer,
        status: 'open',
        breakNote: '',
      },
    }
  );
  if (server) await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
});

test('Health, status page, 404, and Socket.IO handshake', async () => {
  const home = await fetch(`${baseUrl}/`);
  assert.equal(home.status, 200);
  const homeHtml = await home.text();
  assert.ok(homeHtml.includes('Server Running Live'));
  assert.ok(homeHtml.includes('MongoDB Atlas'));

  const health = await api('/api/v1/health');
  assert.equal(health.status, 200);
  assert.equal(health.json.data.database, 'connected');

  const notFound = await api('/api/v1/does-not-exist');
  assert.equal(notFound.status, 404);
  assert.equal(notFound.json.success, false);

  const socketRes = await fetch(`${baseUrl}/socket.io/?EIO=4&transport=polling`);
  assert.equal(socketRes.status, 200);
  const text = await socketRes.text();
  assert.ok(text.includes('"sid"'));
});

test('Auth: validation, login, profile, FCM token, and change-password', async () => {
  const badLogin = await api('/api/v1/auth/login', { method: 'POST', body: { email: 'bad', password: '12' } });
  assert.equal(badLogin.status, 400);
  assert.ok(badLogin.json.errors.length >= 2);

  const wrongPass = await api('/api/v1/auth/login', {
    method: 'POST',
    body: { email: env.ADMIN_EMAIL, password: 'wrongpassword' },
  });
  assert.equal(wrongPass.status, 401);

  const noAuth = await api('/api/v1/auth/me');
  assert.equal(noAuth.status, 401);

  const login = await api('/api/v1/auth/login', {
    method: 'POST',
    body: { email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD },
  });
  assert.equal(login.status, 200);
  token = login.json.data.token;
  assert.ok(token);

  const me = await api('/api/v1/auth/me');
  assert.equal(me.status, 200);
  assert.equal(me.json.data.email, env.ADMIN_EMAIL.toLowerCase());

  const addFcm = await api('/api/v1/auth/fcm-token', { method: 'POST', body: { token: 'sample_fcm_device_token_12345' } });
  assert.equal(addFcm.status, 200);

  const delFcm = await api('/api/v1/auth/fcm-token', { method: 'DELETE', body: { token: 'sample_fcm_device_token_12345' } });
  assert.equal(delFcm.status, 200);

  const badChange = await api('/api/v1/auth/change-password', {
    method: 'PATCH',
    body: { currentPassword: 'WrongPassword1', newPassword: 'NewPassword1' },
  });
  assert.equal(badChange.status, 400);

  const okChange = await api('/api/v1/auth/change-password', {
    method: 'PATCH',
    body: { currentPassword: env.ADMIN_PASSWORD, newPassword: 'TempPassword123' },
  });
  assert.equal(okChange.status, 200);

  const restore = await api('/api/v1/auth/change-password', {
    method: 'PATCH',
    body: { currentPassword: 'TempPassword123', newPassword: env.ADMIN_PASSWORD },
  });
  assert.equal(restore.status, 200);
});

test('Upload (Cloudinary) & Salon gallery + status + overview', async () => {
  const noFile = await api('/api/v1/upload/image', { method: 'POST', body: new FormData() });
  assert.equal(noFile.status, 400);

  const form = new FormData();
  form.append('image', new Blob([Buffer.from(PNG_1X1_BASE64, 'base64')], { type: 'image/png' }), 'test.png');
  const uploaded = await api('/api/v1/upload/image?folder=salon', { method: 'POST', body: form });
  assert.equal(uploaded.status, 201);
  assert.ok(uploaded.json.data.url.startsWith('https://'));
  const { url, publicId } = uploaded.json.data;

  const addGallery = await api('/api/v1/salon/gallery', { method: 'POST', body: { url, publicId } });
  assert.equal(addGallery.status, 201);

  const delGallery = await api(`/api/v1/salon/gallery/${encodeURIComponent(publicId)}`, { method: 'DELETE' });
  assert.equal(delGallery.status, 200);

  const badStatus = await api('/api/v1/salon/status', { method: 'PATCH', body: { status: 'invalid' } });
  assert.equal(badStatus.status, 400);

  const breakStatus = await api('/api/v1/salon/status', {
    method: 'PATCH',
    body: { status: 'break', breakNote: 'Prayer break 15 mins' },
  });
  assert.equal(breakStatus.status, 200);

  const openStatus = await api('/api/v1/salon/status', { method: 'PATCH', body: { status: 'open' } });
  assert.equal(openStatus.status, 200);

  const overview = await api('/api/v1/salon/overview');
  assert.equal(overview.status, 200);
  assert.ok(overview.json.data.liveStats);
});

test('Barbers, Seats, Services CRUD and validation', async () => {
  const badBarber = await api('/api/v1/barbers', { method: 'POST', body: { name: 'R', phone: '123' } });
  assert.equal(badBarber.status, 400);

  const barber = await api('/api/v1/barbers', {
    method: 'POST',
    body: { name: 'Karim Barber', phone: '01712345678', specialty: 'Fade & Beard', experienceYears: 4 },
  });
  assert.equal(barber.status, 201);
  barberId = barber.json.data._id;

  const badId = await api('/api/v1/barbers/not-a-valid-id');
  assert.equal(badId.status, 400);

  const duty = await api(`/api/v1/barbers/${barberId}/duty-status`, { method: 'PATCH', body: { dutyStatus: 'available' } });
  assert.equal(duty.status, 200);

  const seat = await api('/api/v1/seats', {
    method: 'POST',
    body: { seatNumber: 99, label: 'Test Seat 99', assignedBarber: barberId },
  });
  assert.equal(seat.status, 201);
  seatId = seat.json.data._id;

  const dupSeat = await api('/api/v1/seats', { method: 'POST', body: { seatNumber: 99 } });
  assert.equal(dupSeat.status, 409);

  const badService = await api('/api/v1/services', { method: 'POST', body: { name: 'Cut', price: -10 } });
  assert.equal(badService.status, 400);

  const service = await api('/api/v1/services', {
    method: 'POST',
    body: { name: 'Classic Haircut', category: 'Hair', price: 150, durationMinutes: 25 },
  });
  assert.equal(service.status, 201);
  serviceId = service.json.data._id;

  const toggle1 = await api(`/api/v1/services/${serviceId}/toggle`, { method: 'PATCH' });
  assert.equal(toggle1.json.data.isActive, false);
  const toggle2 = await api(`/api/v1/services/${serviceId}/toggle`, { method: 'PATCH' });
  assert.equal(toggle2.json.data.isActive, true);
});

test('Serials: online booking, anti-spam, track, live, walk-in, status, summary, reset', async () => {
  const badPhone = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Rahim', customerPhone: '02711112222', serviceIds: [serviceId] },
  });
  assert.equal(badPhone.status, 400);

  const fakePhone = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Fake', customerPhone: '01700000000', serviceIds: [serviceId] },
  });
  assert.equal(fakePhone.status, 400);

  env.NODE_ENV = 'development';
  const noTurnstile = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Rahim', customerPhone: '01711112222', serviceIds: [serviceId] },
  });
  assert.equal(noTurnstile.status, 400);
  env.NODE_ENV = 'test';

  const badGuests = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Rahim', customerPhone: '01711112222', guestCount: 7, serviceIds: [serviceId] },
  });
  assert.equal(badGuests.status, 400);

  const booked = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Rahim', customerPhone: '01711112222', guestCount: 2, serviceIds: [serviceId], preferredBarber: barberId },
  });
  assert.equal(booked.status, 201);
  assert.equal(booked.json.data.guestCount, 2);
  assert.equal(booked.json.data.totalAmount, 300);
  onlineSerialId = booked.json.data._id;

  const duplicateBooking = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Rahim', customerPhone: '01711112222', serviceIds: [serviceId] },
  });
  assert.equal(duplicateBooking.status, 409);

  const tracked = await api('/api/v1/serials/track/01711112222');
  assert.equal(tracked.status, 200);
  assert.equal(typeof tracked.json.data.peopleAhead, 'number');

  const live = await api('/api/v1/serials/live');
  assert.equal(live.status, 200);
  assert.ok(live.json.data.waiting.some((s) => s.customerPhone.includes('*****')));

  const walkIn = await api('/api/v1/serials/walk-in', {
    method: 'POST',
    body: { customerName: 'Walk-in Guest', serviceIds: [serviceId] },
  });
  assert.equal(walkIn.status, 201);
  walkInSerialId = walkIn.json.data._id;

  const inSeat = await api(`/api/v1/serials/${onlineSerialId}/status`, {
    method: 'PATCH',
    body: { status: 'in_seat', assignedSeat: seatId, assignedBarber: barberId },
  });
  assert.equal(inSeat.status, 200);

  const completed = await api(`/api/v1/serials/${onlineSerialId}/status`, {
    method: 'PATCH',
    body: { status: 'completed', paymentMethod: 'bkash', paidAmount: 150 },
  });
  assert.equal(completed.status, 200);
  assert.equal(completed.json.data.isPaid, true);

  const blocked = await api(`/api/v1/blocked/from-serial/${onlineSerialId}`, {
    method: 'POST',
    body: { reason: 'Test spam block' },
  });
  assert.equal(blocked.status, 201);
  const blockedBook = await api('/api/v1/serials/book', {
    method: 'POST',
    body: { customerName: 'Rahim', customerPhone: '01711112222', serviceIds: [serviceId] },
  });
  assert.equal(blockedBook.status, 403);
  const unblocked = await api(`/api/v1/blocked/${blocked.json.data._id}`, { method: 'DELETE' });
  assert.equal(unblocked.status, 200);

  const cancelWalkIn = await api(`/api/v1/serials/${walkInSerialId}/status`, {
    method: 'PATCH',
    body: { status: 'cancelled' },
  });
  assert.equal(cancelWalkIn.status, 200);

  const summary = await api('/api/v1/serials/summary');
  assert.equal(summary.status, 200);
  assert.ok(summary.json.data.revenueByMethod.bkash >= 150);

  const adminSerials = await api('/api/v1/serials?status=completed');
  assert.equal(adminSerials.status, 200);
  assert.ok(adminSerials.json.data.length >= 1);

  const reset = await api('/api/v1/serials/reset-day', { method: 'POST' });
  assert.equal(reset.status, 200);
  assert.equal(reset.json.data.lastSerialNumber, 0);
});

test('Remaining GET, PATCH, DELETE routes across Salon, Barbers, Seats, Services, Upload', async () => {
  const getSalon = await api('/api/v1/salon');
  assert.equal(getSalon.status, 200);

  const patchSalon = await api('/api/v1/salon', {
    method: 'PATCH',
    body: {
      tagline: 'Best Grooming in Town',
      whyChooseUs: { title: 'কেন আমাদের বেছে নেবেন', highlights: ['জীবাণুমুক্ত যন্ত্রপাতি'] },
      styleShowcase: { title: 'স্টাইল ও গ্যালারি' },
      footer: { copyrightText: '© ২০২৬ টেস্ট সেলুন', whatsapp: '01711223344' },
    },
  });
  assert.equal(patchSalon.status, 200);
  assert.equal(patchSalon.json.data.tagline, 'Best Grooming in Town');
  assert.equal(patchSalon.json.data.whyChooseUs.highlights.length, 1);
  assert.equal(patchSalon.json.data.footer.copyrightText, '© ২০২৬ টেস্ট সেলুন');

  const getBarbers = await api('/api/v1/barbers');
  assert.equal(getBarbers.status, 200);
  const getOneBarber = await api(`/api/v1/barbers/${barberId}`);
  assert.equal(getOneBarber.status, 200);
  const patchBarber = await api(`/api/v1/barbers/${barberId}`, { method: 'PATCH', body: { experienceYears: 6 } });
  assert.equal(patchBarber.status, 200);

  const getSeats = await api('/api/v1/seats');
  assert.equal(getSeats.status, 200);
  const patchSeat = await api(`/api/v1/seats/${seatId}`, { method: 'PATCH', body: { label: 'VIP Seat 99' } });
  assert.equal(patchSeat.status, 200);
  const patchSeatStatus = await api(`/api/v1/seats/${seatId}/status`, { method: 'PATCH', body: { status: 'maintenance' } });
  assert.equal(patchSeatStatus.status, 200);

  const getServices = await api('/api/v1/services');
  assert.equal(getServices.status, 200);
  const patchService = await api(`/api/v1/services/${serviceId}`, { method: 'PATCH', body: { price: 180 } });
  assert.equal(patchService.status, 200);

  const form = new FormData();
  form.append('image', new Blob([Buffer.from(PNG_1X1_BASE64, 'base64')], { type: 'image/png' }), 'del.png');
  const up = await api('/api/v1/upload/image?folder=general', { method: 'POST', body: form });
  assert.equal(up.status, 201);
  const delImg = await api('/api/v1/upload/image', { method: 'DELETE', body: { publicId: up.json.data.publicId } });
  assert.equal(delImg.status, 200);

  const delSeat = await api(`/api/v1/seats/${seatId}`, { method: 'DELETE' });
  assert.equal(delSeat.status, 200);
  const delBarber = await api(`/api/v1/barbers/${barberId}`, { method: 'DELETE' });
  assert.equal(delBarber.status, 200);
  const delService = await api(`/api/v1/services/${serviceId}`, { method: 'DELETE' });
  assert.equal(delService.status, 200);
});

test('Reviews: validation, public create/list, admin toggle & delete', async () => {
  const badReview = await api('/api/v1/reviews', {
    method: 'POST',
    body: { customerName: 'A', rating: 7, comment: 'ok', customerPhone: '123' },
  });
  assert.equal(badReview.status, 400);
  assert.ok(badReview.json.errors.length >= 3);

  const created = await api('/api/v1/reviews', {
    method: 'POST',
    body: {
      customerName: 'সাকিব আল হাসান',
      customerPhone: '01712345678',
      rating: 5,
      comment: 'খুব সুন্দর ও পরিচ্ছন্ন পরিবেশ, কাজ অনেক নিখুঁত।',
      serviceName: 'ক্লাসিক হেয়ার কাট',
    },
  });
  assert.equal(created.status, 201);
  reviewId = created.json.data._id;
  assert.ok(created.json.data.customerPhone.includes('*****'));

  const pubList = await api('/api/v1/reviews?page=1&limit=2');
  assert.equal(pubList.status, 200);
  assert.ok(pubList.json.data.stats.totalReviews >= 1);
  assert.equal(pubList.json.data.pagination.limit, 2);
  assert.equal(pubList.json.data.pagination.page, 1);

  const adminList = await api('/api/v1/reviews/admin');
  assert.equal(adminList.status, 200);

  const toggled = await api(`/api/v1/reviews/${reviewId}/toggle`, { method: 'PATCH' });
  assert.equal(toggled.status, 200);
  assert.equal(toggled.json.data.isVisible, false);

  const deleted = await api(`/api/v1/reviews/${reviewId}`, { method: 'DELETE' });
  assert.equal(deleted.status, 200);
  reviewId = null;
});
