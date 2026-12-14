const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const { open } = require('./db');
const { createStore } = require('./store');
const { createAudit } = require('./audit');
const { authRouter, requireAuth } = require('./auth');
const { buildRouter } = require('./routes');
const { seedIfEmpty } = require('./seed');
const { HttpError } = require('./errors');

// Express 4 does not forward rejected promises from async handlers to the
// error middleware, so wrap every route handler to route errors to next(err).
function catchAsync(router) {
  for (const layer of router.stack) {
    if (!layer.route) continue;
    for (const routeLayer of layer.route.stack) {
      const fn = routeLayer.handle;
      routeLayer.handle = (req, res, next) => {
        try {
          const out = fn(req, res, next);
          if (out && typeof out.catch === 'function') out.catch(next);
        } catch (err) {
          next(err);
        }
      };
    }
  }
  return router;
}

async function createApp({ dbPath } = {}) {
  const db = await open(dbPath);
  const store = createStore(db);
  const audit = createAudit(db);
  if (config.autoSeed) await seedIfEmpty(db, store);

  const app = express();
  app.disable('x-powered-by');
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // API is consumed cross-origin by the Vite dev server
  app.use(cors({ origin: config.corsOrigins, credentials: true }));
  app.use(express.json({ limit: '1mb' }));

  // Express 4 does not catch async/sync throws in nested routers automatically for async fns,
  // but all handlers here are synchronous, so thrown HttpErrors reach the error handler below.
  app.get('/api/health', async (_req, res) => {
    let database = 'connected';
    try { await db.get('SELECT 1'); } catch { database = 'error'; }
    res.json({ status: 'ok', database, timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', catchAsync(authRouter({ db, audit })));
  app.use('/api', requireAuth(db), catchAsync(buildRouter({ db, store, audit })));

  app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Endpoint not found')));

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
    if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON body' });
    console.error(err);
    res.status(500).json({ message: config.isProd ? 'Internal server error' : err.message });
  });

  app.locals.db = db;
  return app;
}

module.exports = { createApp };
