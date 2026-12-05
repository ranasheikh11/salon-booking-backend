import { createApp } from '../src/app.js';
import { connectDB } from '../src/config/db.js';
import { initFirebase } from '../src/config/firebase.js';
import { seedInitialData } from '../src/core/utils/seedAdmin.js';

const app = createApp();
let initPromise = null;

function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await seedInitialData();
      initFirebase();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  await ensureInitialized();
  return app(req, res);
}
