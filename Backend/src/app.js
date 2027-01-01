const express = require('express');
const cors = require('cors');
const componentRoutes = require('./router/componentRoutes');
const { isDBConnected, health, getDatabaseHint } = require('./bd_config/db');

const app = express();
require('./middleware/security')(app);
app.use('/auth/google', require('./router/google'));

const allowedOrigins = new Set(
  [
    'https://3d-geometry-delta.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000',
    ...(process.env.APP_URL ? process.env.APP_URL.split(',') : []),
    ...(process.env.CORS_ORIGINS ? process.env.CORS_ORIGINS.split(',') : []),
  ]
    .map((value) => value.trim())
    .filter((value) => URL.canParse(value))
    .map((value) => new URL(value).origin),
);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(origin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
  }),
);
app.post(
  '/api/billing/webhook',
  express.raw({ type: 'application/json' }),
  require('./controller/billingController').webhook,
);
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', async (req, res) => {
  const dbConnected = await health();
  res.set('Cache-Control', 'no-store').json({
    status: dbConnected ? 'ok' : 'degraded',
    database: 'D1',
    dbConnected,
    databaseHint: !dbConnected && process.env.NODE_ENV !== 'production' ? getDatabaseHint() : undefined,
  });
});

app.use(
  '/api',
  (req, res, next) => {
    if (!isDBConnected() && !req.path.startsWith('/exports/') && req.path !== '/billing/status')
      return res.status(503).json({ error: 'Database unavailable.' });
    next();
  },
  componentRoutes,
);

app.use((err, req, res, next) => {
  if (err.message !== 'D1 unavailable') return next(err);
  res.status(503).json({ error: 'Database unavailable.' });
});

module.exports = app;
