const bcrypt = require('bcryptjs');
const config = require('./config');
const data = require('./seed-data.json');

const DEMO_PASSWORD = 'Password@123';

const USERS = [
  { name: 'Sarah Johnson', email: 'sarah.johnson@procuremax.com', role: 'account-manager', department: 'Finance' },
  { name: 'David Miller', email: 'david.miller@procuremax.com', role: 'inventory-officer', department: 'Warehouse' },
  { name: 'TechPro Solutions', email: 'sales@techpro.com', role: 'vendor', department: 'External Supplier', supplier_id: 1 },
  { name: 'Michael Chen', email: 'michael.chen@procuremax.com', role: 'purchase-manager', department: 'Procurement' },
  { name: 'Emily Davis', email: 'emily.davis@procuremax.com', role: 'inventory-officer', department: 'Warehouse', active: 0 },
  { name: 'Alex Admin', email: 'admin@procuremax.com', role: 'it-admin', department: 'IT' },
];

// Reorder thresholds for the items the original mock "low stock" list covered.
const LOW_STOCK = Object.fromEntries(data.mockLowStockProducts.map((p) => [p.productId, p]));

async function seed(db, store) {
  const hash = bcrypt.hashSync(DEMO_PASSWORD, config.bcryptRounds);
  
  await db.run('BEGIN TRANSACTION');
  try {
    for (const u of USERS) {
      await db.run(
        'INSERT INTO users (name,email,password_hash,role,department,supplier_id,active) VALUES (?,?,?,?,?,?,?)',
        u.name, u.email, hash, u.role, u.department, u.supplier_id ?? null, u.active ?? 1
      );
    }
    
    const load = async (name, rows, idKey) => {
      for (const row of rows) {
        await store.insert(name, row, row[idKey]);
      }
    };
    
    await load('categories', data.mockCategories, 'categoryId');
    await load('suppliers', data.mockSuppliers, 'supplierId');
    await load('products', data.mockProducts, 'productId');
    await load('purchaseOrders', data.mockPurchaseOrders, 'orderId');
    await load('inventory', data.mockInventoryItems.map((i) => {
      const low = LOW_STOCK[i.productId];
      return { ...i, reorderLevel: low?.threshold ?? Math.ceil(i.maxCapacity * 0.2),
        recommendedOrderQty: low?.recommendedOrderQty ?? Math.max(i.maxCapacity - i.currentStock, 0) };
    }), 'inventoryId');
    await load('reorderRequests', data.mockReorderRequests, 'requestId');
    await load('quotations', data.mockQuotations, 'quotationId');
    await load('invoices', data.mockInvoices, 'invoiceId');
    await load('budgets', data.mockBudgetSummary, 'id');
    
    await db.run('COMMIT');
  } catch (err) {
    await db.run('ROLLBACK');
    throw err;
  }
}

async function seedIfEmpty(db, store) {
  const row = await db.get('SELECT COUNT(*) as c FROM users');
  if (row.c === 0) {
    await seed(db, store);
    console.log(`Seeded demo data. Demo password for all users: ${DEMO_PASSWORD}`);
  }
}

module.exports = { seed, seedIfEmpty, DEMO_PASSWORD, USERS };

// `npm run seed` -> wipes the database file and reseeds.
if (require.main === module) {
  (async () => {
    const fs = require('fs');
    if (process.argv.includes('--reset')) for (const f of [config.dbPath, `${config.dbPath}-wal`, `${config.dbPath}-shm`]) fs.rmSync(f, { force: true });
    const { open } = require('./db');
    const { createStore } = require('./store');
    const db = await open();
    await seedIfEmpty(db, createStore(db));
    await db.close();
  })();
}
