import { hasCloudinaryConfig } from '../../config/cloudinary.js';
import { isDBConnected } from '../../config/db.js';
import { env } from '../../config/env.js';
import { isFirebaseReady } from '../../config/firebase.js';
import { getIO } from '../../config/socket.js';
import { statusPageStyles } from './statusPageStyles.js';

function formatUptime(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return h > 0 ? `${h}h ${m}m ${rem}s` : m > 0 ? `${m}m ${rem}s` : `${rem}s`;
}

function getDhakaTime() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dhaka',
    dateStyle: 'medium',
    timeStyle: 'medium',
  }).format(new Date());
}

export function renderStatusPage(_req, res) {
  const dbOk = isDBConnected();
  const fcmOk = isFirebaseReady();
  const socketOk = Boolean(getIO());

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Salon Booking API — Running</title>
  <style>${statusPageStyles}</style>
</head>
<body>
  <main class="wrap">
    <section class="hero">
      <div class="top">
        <span class="badge"><span class="dot"></span> Server Running Live</span>
        <span class="chip">Port ${env.PORT} &bull; ${env.NODE_ENV}</span>
      </div>
      <h1>Salon Booking &amp; Queue API</h1>
      <p class="sub">Backend service for Flutter Admin App &amp; React Customer Website &mdash; REST API v1, Socket.IO Realtime, Cloudinary Media &amp; Firebase FCM.</p>

      <div class="grid">
        <div class="card"><div class="label">MongoDB Atlas</div><div class="val ${dbOk ? 'ok' : 'warn'}">${dbOk ? 'Connected' : 'Disconnected'}</div></div>
        <div class="card"><div class="label">Socket.IO Realtime</div><div class="val ${socketOk ? 'ok' : 'warn'}">${socketOk ? 'Active' : 'Inactive'}</div></div>
        <div class="card"><div class="label">Cloudinary Media</div><div class="val ${hasCloudinaryConfig ? 'ok' : 'warn'}">${hasCloudinaryConfig ? 'Ready' : 'Not Set'}</div></div>
        <div class="card"><div class="label">Firebase FCM</div><div class="val ${fcmOk ? 'ok' : 'warn'}">${fcmOk ? 'Initialized' : 'Dry-Run'}</div></div>
        <div class="card"><div class="label">Server Uptime</div><div class="val">${formatUptime(process.uptime())}</div></div>
        <div class="card"><div class="label">Dhaka Time (BDT)</div><div class="val">${getDhakaTime()}</div></div>
      </div>

      <div class="section">
        <div class="sec-title">Quick Public GET Endpoints</div>
        <div class="links">
          <a class="pill" href="/api/v1/health">/api/v1/health</a>
          <a class="pill" href="/api/v1/salon/overview">/api/v1/salon/overview</a>
          <a class="pill" href="/api/v1/salon">/api/v1/salon</a>
          <a class="pill" href="/api/v1/barbers">/api/v1/barbers</a>
          <a class="pill" href="/api/v1/seats">/api/v1/seats</a>
          <a class="pill" href="/api/v1/services">/api/v1/services</a>
          <a class="pill" href="/api/v1/serials/live">/api/v1/serials/live</a>
        </div>
      </div>

      <div class="section">
        <div class="sec-title">Realtime Socket.IO Events</div>
        <div class="links">
          <span class="chip">salon:status_updated</span>
          <span class="chip">seat:updated</span>
          <span class="chip">barber:updated</span>
          <span class="chip">serial:created</span>
          <span class="chip">serial:updated</span>
          <span class="chip">serial:day_reset</span>
        </div>
      </div>

      <footer class="foot">
        <span>API Base: /api/v1 &bull; Node ${process.version}</span>
        <span>Auth: /api/v1/auth/login &bull; Booking: POST /api/v1/serials/book</span>
      </footer>
    </section>
  </main>
</body>
</html>`;

  res.status(200).type('html').send(html);
}
