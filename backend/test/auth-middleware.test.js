process.env.AUTO_SEED = 'false';

const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

let app;
let server;
let base;

before(async () => {
  app = await createApp({ dbPath: ':memory:' });
  server = app.listen(0);
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  base = `http://localhost:${server.address().port}`;
});

after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
  if (app) await app.locals.db.close();
});

test('invalid bearer tokens return 401 without terminating the server', async () => {
  const unauthorized = await fetch(`${base}/api/auth/me`, {
    headers: { Authorization: 'Bearer invalid-token' },
  });
  assert.equal(unauthorized.status, 401);
  assert.deepEqual(await unauthorized.json(), { message: 'Invalid or expired token' });

  const health = await fetch(`${base}/api/health`);
  assert.equal(health.status, 200);
  assert.equal((await health.json()).status, 'ok');
});
