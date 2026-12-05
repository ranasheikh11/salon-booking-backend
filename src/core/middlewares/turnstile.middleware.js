import { env } from '../../config/env.js';
import { AppError } from '../errors/AppError.js';

export async function verifyTurnstile(req, _res, next) {
  if (!env.TURNSTILE_SECRET_KEY || env.NODE_ENV === 'test') return next();

  const token = String(req.body?.turnstileToken || '').trim();
  if (!token) {
    return next(new AppError(400, 'অনুগ্রহ করে মানব যাচাইকরণ (Turnstile) সম্পন্ন করুন।'));
  }

  try {
    const body = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token,
      remoteip: req.ip || '',
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body,
    });
    const data = await res.json();
    if (!data.success) {
      return next(new AppError(403, 'মানব যাচাইকরণ ব্যর্থ হয়েছে। পেজ রিলোড করে আবার চেষ্টা করুন।'));
    }
    return next();
  } catch {
    return next(new AppError(502, 'নিরাপত্তা যাচাইকরণ সার্ভারে সমস্যা হয়েছে। একটু পর চেষ্টা করুন।'));
  }
}
