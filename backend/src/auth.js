const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('./config');
const { ROLE_PERMISSIONS } = require('./permissions');
const { HttpError, bad, forbidden } = require('./errors');

const publicUser = (row) => ({
  id: row.id,
  name: row.name,
  email: row.email,
  role: row.role,
  department: row.department,
  supplierId: row.supplier_id ?? null,
  active: !!row.active,
});

function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

// Simple in-memory login throttle: 10 failed attempts / 15 min per ip+email.
const attempts = new Map();
const WINDOW_MS = 15 * 60 * 1000;
function throttled(key) {
  const now = Date.now();
  const list = (attempts.get(key) || []).filter((t) => now - t < WINDOW_MS);
  attempts.set(key, list);
  return list.length >= 10;
}
const recordFailure = (key) => attempts.set(key, [...(attempts.get(key) || []), Date.now()]);

function authRouter({ db, audit }) {
  const router = express.Router();

  router.post('/login', async (req, res, next) => {
    try {
      const email = String(req.body?.email || '').trim();
      const password = String(req.body?.password || '');
      if (!email || !password) throw bad('Email and password are required');

      const key = `${req.ip}|${email.toLowerCase()}`;
      if (throttled(key)) throw new HttpError(429, 'Too many failed attempts. Try again later.');

      const row = await db.get('SELECT * FROM users WHERE email = ?', email);
      if (!row || !bcrypt.compareSync(password, row.password_hash)) {
        recordFailure(key);
        throw new HttpError(401, 'Invalid email or password');
      }
      if (!row.active) throw forbidden('This account has been deactivated');

      attempts.delete(key);
      await db.run("UPDATE users SET last_login = datetime('now') WHERE id = ?", row.id);
      const user = publicUser(row);
      await audit({ user }, 'LOGIN', 'user', user.id, null);
      res.json({ token: signToken(row), user, permissions: ROLE_PERMISSIONS[row.role] });
    } catch (err) {
      next(err);
    }
  });

  router.get('/me', requireAuth(db), (req, res) => {
    res.json({ user: req.user, permissions: ROLE_PERMISSIONS[req.user.role] });
  });

  router.post('/change-password', requireAuth(db), async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) throw bad('currentPassword and newPassword are required');
    if (String(newPassword).length < 8) throw bad('New password must be at least 8 characters');
    const row = await db.get('SELECT * FROM users WHERE id = ?', req.user.id);
    if (!bcrypt.compareSync(String(currentPassword), row.password_hash)) throw new HttpError(401, 'Current password is incorrect');
    await db.run('UPDATE users SET password_hash = ? WHERE id = ?',
      bcrypt.hashSync(String(newPassword), config.bcryptRounds), row.id);
    await audit(req, 'CHANGE_PASSWORD', 'user', row.id, null);
    res.json({ message: 'Password updated' });
  });

  return router;
}

// Verifies the Bearer token and loads the *current* user from the DB, so a
// deactivated user or changed role takes effect immediately.
function requireAuth(db) {
  return async (req, _res, next) => {
    try {
      const header = req.headers.authorization || '';
      const token = header.startsWith('Bearer ') ? header.slice(7) : null;
      if (!token) throw new HttpError(401, 'Authentication required');
      let payload;
      try {
        payload = jwt.verify(token, config.jwtSecret);
      } catch {
        throw new HttpError(401, 'Invalid or expired token');
      }
      const row = await db.get('SELECT * FROM users WHERE id = ?', payload.sub);
      if (!row || !row.active) throw new HttpError(401, 'Account not available');
      req.user = publicUser(row);
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

const can = (permission) => (req, _res, next) => {
  if (!ROLE_PERMISSIONS[req.user.role]?.[permission]) throw forbidden();
  next();
};

module.exports = { authRouter, requireAuth, can, publicUser };
