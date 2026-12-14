const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { open: openSqlite } = require('sqlite');
const config = require('./config');

// Each document collection stores the entity as JSON, keyed by the same numeric id
// the React UI already uses (supplierId, orderId, ...). Users and audit logs are
// proper relational tables.
const COLLECTIONS = {
  suppliers: 'supplierId',
  categories: 'categoryId',
  products: 'productId',
  purchaseOrders: 'orderId',
  inventory: 'inventoryId',
  reorderRequests: 'requestId',
  quotations: 'quotationId',
  invoices: 'invoiceId',
  budgets: 'id',
};

async function open(dbPath = config.dbPath) {
  if (dbPath !== ':memory:') fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = await openSqlite({
    filename: dbPath,
    driver: sqlite3.Database
  });
  
  await db.exec('PRAGMA journal_mode = WAL');
  await db.exec('PRAGMA foreign_keys = ON');

  for (const name of Object.keys(COLLECTIONS)) {
    await db.exec(`CREATE TABLE IF NOT EXISTS ${name} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      data TEXT NOT NULL
    )`);
  }
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL DEFAULT '',
      supplier_id INTEGER,
      active INTEGER NOT NULL DEFAULT 1,
      last_login TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ts TEXT NOT NULL DEFAULT (datetime('now')),
      user_id INTEGER,
      user_name TEXT,
      action TEXT NOT NULL,
      entity TEXT NOT NULL,
      entity_id TEXT,
      detail TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_audit_ts ON audit_logs(ts);
  `);
  return db;
}

module.exports = { open, COLLECTIONS };
