import mongoose from 'mongoose';
import { env } from './env.js';

const cached = globalThis.__mongooseCache ?? (globalThis.__mongooseCache = { conn: null, promise: null });

export async function connectDB() {
  if (mongoose.connection.readyState === 1 && cached.conn) return cached.conn;

  try {
    if (!cached.promise) {
      mongoose.set('strictQuery', true);
      cached.promise = mongoose.connect(env.MONGODB_URI, { bufferCommands: false });
    }
    cached.conn = await cached.promise;
    console.log(`MongoDB connected: ${cached.conn.connection.host}/${cached.conn.connection.name}`);
    return cached.conn;
  } catch (error) {
    cached.promise = null;
    console.error('MongoDB connection failed:', error.message);
    if (!process.env.VERCEL) process.exit(1);
    throw error;
  }
}

export function isDBConnected() {
  return mongoose.connection.readyState === 1;
}
