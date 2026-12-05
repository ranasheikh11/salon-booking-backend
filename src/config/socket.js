import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from './env.js';

let ioInstance = null;

export function initSocket(httpServer) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN === '*' ? '*' : env.CORS_ORIGIN.split(','),
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.join('public_salon');
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;

    if (token) {
      try {
        const decoded = jwt.verify(token, env.JWT_SECRET);
        if (decoded?.id) socket.join('admin_room');
      } catch {
        // Invalid socket token stays on public_salon only
      }
    }
  });

  return ioInstance;
}

export function getIO() {
  return ioInstance;
}

export function emitPublicEvent(event, payload) {
  if (!ioInstance) return;
  ioInstance.to('public_salon').emit(event, payload);
}

export function emitAdminEvent(event, payload) {
  if (!ioInstance) return;
  ioInstance.to('admin_room').emit(event, payload);
}
