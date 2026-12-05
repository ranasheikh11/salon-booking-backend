import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { isDBConnected } from './config/db.js';
import { env } from './config/env.js';
import { errorHandler, notFoundHandler } from './core/middlewares/error.middleware.js';
import { requestLogger } from './core/middlewares/requestLogger.middleware.js';
import { sendSuccess } from './core/utils/apiResponse.js';
import { renderStatusPage } from './core/views/statusPage.js';
import authRoutes from './features/auth/auth.routes.js';
import barberRoutes from './features/barbers/barber.routes.js';
import blockedRoutes from './features/blocked/blocked.routes.js';
import reviewRoutes from './features/reviews/review.routes.js';
import salonRoutes from './features/salon/salon.routes.js';
import seatRoutes from './features/seats/seat.routes.js';
import serialRoutes from './features/serials/serial.routes.js';
import serviceRoutes from './features/services/service.routes.js';
import uploadRoutes from './features/upload/upload.routes.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(','),
    })
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  if (env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
  }
  app.use(requestLogger);

  app.get('/', renderStatusPage);

  app.get('/api/v1/health', (_req, res) => {
    return sendSuccess(res, {
      message: 'Salon Booking API is healthy',
      data: { uptime: Math.round(process.uptime()), database: isDBConnected() ? 'connected' : 'disconnected' },
    });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/salon', salonRoutes);
  app.use('/api/v1/barbers', barberRoutes);
  app.use('/api/v1/seats', seatRoutes);
  app.use('/api/v1/services', serviceRoutes);
  app.use('/api/v1/serials', serialRoutes);
  app.use('/api/v1/reviews', reviewRoutes);
  app.use('/api/v1/blocked', blockedRoutes);
  app.use('/api/v1/upload', uploadRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
