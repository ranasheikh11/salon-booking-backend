import { z } from 'zod';

export const loginSchema = {
  body: z.object({
    email: z.string({ required_error: 'Email is required' }).trim().email('Provide a valid email address'),
    password: z.string({ required_error: 'Password is required' }).min(6, 'Password must be at least 6 characters'),
  }),
};

export const changePasswordSchema = {
  body: z
    .object({
      currentPassword: z.string({ required_error: 'Current password is required' }).min(1, 'Current password is required'),
      newPassword: z.string({ required_error: 'New password is required' }).min(6, 'New password must be at least 6 characters'),
    })
    .refine((data) => data.currentPassword !== data.newPassword, {
      message: 'New password must be different from current password',
      path: ['newPassword'],
    }),
};

export const fcmTokenSchema = {
  body: z.object({
    token: z.string({ required_error: 'FCM token is required' }).trim().min(10, 'Invalid FCM token'),
  }),
};
