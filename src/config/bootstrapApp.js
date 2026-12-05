import { connectDB } from './db.js';
import { initFirebase, isFirebaseReady } from './firebase.js';
import { seedInitialData } from '../core/utils/seedAdmin.js';

let readyPromise = null;

export function ensureAppReady() {
  if (!readyPromise) {
    readyPromise = (async () => {
      await connectDB();
      await seedInitialData();
      if (!isFirebaseReady()) initFirebase();
    })().catch((err) => {
      readyPromise = null;
      throw err;
    });
  }
  return readyPromise;
}
