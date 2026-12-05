const SENSITIVE_KEYS = new Set(['password', 'currentPassword', 'newPassword', 'token']);

function redactObject(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return `[Array(${value.length})]`;
  const clean = {};
  for (const [k, v] of Object.entries(value)) {
    clean[k] = SENSITIVE_KEYS.has(k) ? '***' : v;
  }
  return clean;
}

function summarizeResponse(body) {
  if (!body || typeof body !== 'object') return '';
  const summary = {
    success: body.success,
    message: body.message,
  };
  if (Array.isArray(body.errors) && body.errors.length > 0) {
    summary.errors = body.errors;
  }
  return JSON.stringify(summary);
}

export function requestLogger(req, res, next) {
  if (!req.originalUrl.startsWith('/api')) return next();

  const start = Date.now();
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    res.locals.loggedResponse = body;
    return originalJson(body);
  };

  res.on('finish', () => {
    const ms = Date.now() - start;
    const tag = res.statusCode >= 400 ? '[API ERROR]' : '[API]';
    const reqMeta = req.body && Object.keys(req.body).length > 0 ? ` | req=${JSON.stringify(redactObject(req.body))}` : '';
    const resMeta = res.locals.loggedResponse ? ` | res=${summarizeResponse(res.locals.loggedResponse)}` : '';
    console.log(`${tag} ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)${reqMeta}${resMeta}`);
  });

  return next();
}
