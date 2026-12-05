import fs from 'node:fs';
import path from 'node:path';
import admin from 'firebase-admin';
import { env } from './env.js';

let firebaseReady = false;

function loadServiceAccount() {
  if (env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const resolvedPath = path.resolve(process.cwd(), env.FIREBASE_SERVICE_ACCOUNT_PATH);
    if (fs.existsSync(resolvedPath)) {
      return JSON.parse(fs.readFileSync(resolvedPath, 'utf8'));
    }
    console.warn(`Firebase service account file not found at: ${resolvedPath}`);
  }

  if (env.FIREBASE_PROJECT_ID && env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) {
    return {
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    };
  }

  return null;
}

export function initFirebase() {
  const serviceAccount = loadServiceAccount();
  if (!serviceAccount) {
    console.warn('Firebase FCM credentials not set. Push notifications are in dry-run mode.');
    return false;
  }

  if (!admin.apps.length) {
    admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  }

  firebaseReady = true;
  console.log(`Firebase Admin FCM initialized (${serviceAccount.project_id || serviceAccount.projectId})`);
  return true;
}

export function isFirebaseReady() {
  return firebaseReady;
}

export async function sendMulticastPush(tokens, { title, body, data = {} }) {
  if (!tokens?.length) return { sent: 0, invalidTokens: [] };
  if (!firebaseReady) return { sent: 0, invalidTokens: [], skipped: true };

  try {
    const response = await admin.messaging().sendEachForMulticast({
      tokens,
      notification: { title, body },
      data: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, String(v)])),
      android: { priority: 'high', notification: { channelId: 'salon_serials', sound: 'default' } },
      apns: { payload: { aps: { sound: 'default' } } },
    });

    const invalidTokens = [];
    response.responses.forEach((res, idx) => {
      const code = res.error?.code;
      if (
        !res.success &&
        (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-registration-token')
      ) {
        invalidTokens.push(tokens[idx]);
      }
    });

    return { sent: response.successCount, invalidTokens };
  } catch (error) {
    console.error('FCM multicast push error:', error.message);
    return { sent: 0, invalidTokens: [], error: error.message };
  }
}
