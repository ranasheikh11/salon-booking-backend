import http from 'http';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { initFirebase } from './config/firebase.js';
import { initSocket } from './config/socket.js';
import { seedInitialData } from './core/utils/seedAdmin.js';

async function bootstrap() {
  await connectDB();
  await seedInitialData();
  initFirebase();

  const app = createApp();
  const server = http.createServer(app);
  const io = initSocket(server);

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${env.PORT} is already in use. Stop the other process or change PORT in .env.`);
      process.exit(1);
    }
    throw error;
  });

  const shutdown = async () => {
    io.close();
    server.close(async () => {
      await mongoose.disconnect().catch(() => null);
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  server.listen(env.PORT, () => {
    console.log(`Salon Booking Server running on http://localhost:${env.PORT} (${env.NODE_ENV})`);
  });
}

bootstrap();
