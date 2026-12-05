import { emitPublicEvent } from '../../config/socket.js';
import { SalonSettings } from '../salon/salon.model.js';
import { Serial } from './serial.model.js';
import { getTodayKey } from './serial.helper.js';

export async function resetDailySerials() {
  const today = getTodayKey();
  await SalonSettings.findOneAndUpdate(
    { key: 'default' },
    { $set: { currentDateKey: today, lastSerialNumber: 0 } },
    { upsert: true }
  );
  emitPublicEvent('serial:day_reset', { dateKey: today });
  return { dateKey: today, lastSerialNumber: 0 };
}

export async function getDailySummary(dateKey) {
  const targetDate = dateKey || getTodayKey();
  const serials = await Serial.find({ dateKey: targetDate });

  const summary = {
    dateKey: targetDate,
    totalSerials: serials.length,
    onlineCount: 0,
    walkInCount: 0,
    waitingCount: 0,
    inSeatCount: 0,
    completedCount: 0,
    cancelledCount: 0,
    totalRevenue: 0,
    revenueByMethod: { cash: 0, bkash: 0, nagad: 0 },
  };

  for (const s of serials) {
    if (s.source === 'online') summary.onlineCount += 1;
    else summary.walkInCount += 1;

    if (s.status === 'waiting') summary.waitingCount += 1;
    if (s.status === 'in_seat') summary.inSeatCount += 1;
    if (s.status === 'completed') {
      summary.completedCount += 1;
      summary.totalRevenue += s.paidAmount || 0;
      if (summary.revenueByMethod[s.paymentMethod] !== undefined) {
        summary.revenueByMethod[s.paymentMethod] += s.paidAmount || 0;
      }
    }
    if (s.status === 'cancelled') summary.cancelledCount += 1;
  }

  return summary;
}
