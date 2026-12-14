const config = require('./config');
const { createApp } = require('./app');

(async () => {
  const app = await createApp();
  const server = app.listen(config.port, () => {
    console.log(`ProcureMax API running on http://localhost:${config.port}/api`);
    console.log(`Health check:        http://localhost:${config.port}/api/health`);
  });

  const shutdown = async () => {
    server.close(async () => { await app.locals.db.close(); process.exit(0); });
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
})();
