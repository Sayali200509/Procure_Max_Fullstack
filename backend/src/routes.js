const express = require('express');
const bcrypt = require('bcryptjs');
const config = require('./config');
const { can } = require('./auth');
const { ROLES } = require('./permissions');
const { bad, notFound, conflict, forbidden } = require('./errors');

const today = () => new Date().toISOString();
const num = (v, label) => {
  const n = Number(v);
  if (!Number.isFinite(n)) throw bad(`${label} must be a number`);
  return n;
};
const required = (body, fields) => {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || body[f] === '');
  if (missing.length) throw bad(`Missing required field(s): ${missing.join(', ')}`);
};
const oneOf = (v, allowed, label) => {
  if (!allowed.includes(v)) throw bad(`${label} must be one of: ${allowed.join(', ')}`);
  return v;
};
const PRIORITIES = ['low', 'medium', 'high', 'urgent'];

function inventoryStatus(item) {
  const pct = item.maxCapacity > 0 ? (item.currentStock / item.maxCapacity) * 100 : 0;
  if (item.currentStock <= 0) return { status: 'out-of-stock', alertTriggered: true };
  if (pct < 20) return { status: 'low-stock', alertTriggered: true };
  if (pct > 90) return { status: 'overstocked', alertTriggered: item.alertTriggered ?? false };
  return { status: 'in-stock', alertTriggered: false };
}

function buildRouter({ db, store, audit }) {
  const r = express.Router();

  // Small helper to declare a standard CRUD resource.
  function crud(path, collection, label, perms, hooks = {}) {
    const idKey = require('./db').COLLECTIONS[collection];
    const list = async (req) => {
      const rows = await store.list(collection);
      return hooks.filterList ? hooks.filterList(rows, req) : rows;
    };
    r.get(`/${path}`, perms.view, async (req, res) => res.json(await list(req)));
    r.get(`/${path}/:id`, perms.view, async (req, res) => {
      const row = await store.get(collection, req.params.id);
      if (!row || (hooks.filterList && !hooks.filterList([row], req).length)) throw notFound(label);
      res.json(row);
    });
    r.post(`/${path}`, perms.write, async (req, res) => {
      const body = hooks.beforeCreate ? await hooks.beforeCreate({ ...req.body }, req) : { ...req.body };
      const row = await store.insert(collection, body);
      const final = hooks.afterCreate ? await hooks.afterCreate(row, req) : row;
      await audit(req, 'CREATE', collection, row[idKey], null);
      res.status(201).json(final);
    });
    r.put(`/${path}/:id`, perms.write, async (req, res) => {
      const current = await store.get(collection, req.params.id);
      if (!current) throw notFound(label);
      const patch = hooks.beforeUpdate ? await hooks.beforeUpdate({ ...req.body }, current, req) : { ...req.body };
      const row = await store.patch(collection, req.params.id, patch);
      await audit(req, 'UPDATE', collection, row[idKey], { changed: Object.keys(patch) });
      res.json(row);
    });
    r.delete(`/${path}/:id`, perms.remove || perms.write, async (req, res) => {
      const current = await store.get(collection, req.params.id);
      if (!current) throw notFound(label);
      if (hooks.beforeDelete) await hooks.beforeDelete(current, req);
      await store.remove(collection, req.params.id);
      await audit(req, 'DELETE', collection, req.params.id, null);
      res.json({ message: `${label} deleted` });
    });
  }

  // ---------- Dashboard ----------
  r.get('/dashboard/stats', can('canViewDashboard'), async (req, res) => {
    const pos = await store.list('purchaseOrders');
    const inv = await store.list('invoices');
    const budgets = await store.list('budgets');
    const items = await store.list('inventory');
    res.json({
      totalPurchaseOrders: pos.length,
      pendingOrders: pos.filter((p) => p.status === 'pending').length,
      totalSuppliers: await store.count('suppliers'),
      lowStockItems: items.filter((i) => ['low-stock', 'out-of-stock'].includes(i.status)).length,
      openInvoices: inv.filter((i) => ['pending', 'overdue'].includes(i.status)).length,
      totalCommittedSpend: budgets.reduce((s, b) => s + (b.committedSpend || 0), 0),
    });
  });

  // ---------- Suppliers ----------
  crud('suppliers', 'suppliers', 'Supplier', {
    view: can('canViewSuppliers'), write: can('canManageSuppliers'),
  }, {
    beforeCreate: (b) => {
      required(b, ['supplierName', 'email']);
      return { contactPerson: '', phone: '', address: '', active: true, ...b };
    },
    beforeDelete: async (s) => {
      const pos = await store.list('purchaseOrders');
      if (pos.some((p) => p.supplierId === s.supplierId))
        throw conflict('Supplier has purchase orders and cannot be deleted. Deactivate it instead.');
    },
  });

  // ---------- Categories & products (reference data) ----------
  const authed = (_req, _res, next) => next(); // any signed-in user may read reference data
  crud('categories', 'categories', 'Category', { view: authed, write: can('canManageInventory') }, {
    beforeCreate: (b) => { required(b, ['categoryName']); return { description: '', ...b }; },
  });
  crud('products', 'products', 'Product', { view: authed, write: can('canManageInventory') }, {
    beforeCreate: (b) => {
      required(b, ['productName', 'unitPrice']);
      return { description: '', unit: 'piece', sku: '', active: true, categoryId: null, ...b, unitPrice: num(b.unitPrice, 'unitPrice') };
    },
  });

  // ---------- Purchase orders ----------
  const poFilter = (rows, req) =>
    req.user.role === 'vendor' ? rows.filter((p) => p.supplierId === req.user.supplierId) : rows;

  async function normalizeItems(items, orderId) {
    if (!Array.isArray(items) || items.length === 0) throw bad('At least one line item is required');
    const result = [];
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const product = await store.get('products', it.productId);
      if (!product) throw bad(`Unknown productId ${it.productId}`);
      const quantity = num(it.quantity, 'quantity');
      if (quantity <= 0) throw bad('quantity must be greater than 0');
      const unitPrice = it.unitPrice !== undefined ? num(it.unitPrice, 'unitPrice') : product.unitPrice;
      result.push({
        orderItemId: i + 1, orderId, productId: product.productId, quantity, unitPrice,
        lineTotal: Math.round(quantity * unitPrice * 100) / 100,
        productName: product.productName, sku: product.sku,
      });
    }
    return result;
  }
  const sumTotal = (items) => Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;

  r.get('/purchase-orders', can('canViewPurchaseOrders'), async (req, res) => res.json(poFilter(await store.list('purchaseOrders'), req)));
  r.get('/purchase-orders/:id', can('canViewPurchaseOrders'), async (req, res) => {
    const po = await store.get('purchaseOrders', req.params.id);
    if (!po || !poFilter([po], req).length) throw notFound('Purchase order');
    res.json(po);
  });
  r.post('/purchase-orders', can('canCreatePurchaseOrders'), async (req, res) => {
    const b = req.body || {};
    required(b, ['supplierId']);
    const supplier = await store.get('suppliers', b.supplierId);
    if (!supplier) throw bad('Unknown supplierId');
    const priority = b.priority ? oneOf(b.priority, PRIORITIES, 'priority') : 'medium';
    const status = b.status === 'draft' ? 'draft' : 'pending';
    
    await db.run('BEGIN TRANSACTION');
    try {
      const po = await store.insert('purchaseOrders', {
        supplierId: supplier.supplierId, supplierName: supplier.supplierName,
        orderDate: today(), deliveryDate: b.deliveryDate || '', totalAmount: 0, status, priority,
        requestedBy: b.requestedBy || req.user.name, items: [], pendingApprovals: [],
      });
      const items = await normalizeItems(b.items, po.orderId);
      const finalPo = await store.patch('purchaseOrders', po.orderId, {
        items, totalAmount: sumTotal(items),
        pendingApprovals: status === 'pending'
          ? [{ approvalId: 1, orderId: po.orderId, approverRole: 'Purchase Manager', approverName: '',
              status: 'pending', actionDate: today(), notes: 'Awaiting approval' }]
          : [],
      });
      await db.run('COMMIT');
      await audit(req, 'CREATE', 'purchaseOrders', finalPo.orderId, { totalAmount: finalPo.totalAmount });
      res.status(201).json(finalPo);
    } catch (err) {
      await db.run('ROLLBACK');
      throw err;
    }
  });
  r.put('/purchase-orders/:id', can('canCreatePurchaseOrders'), async (req, res) => {
    const current = await store.get('purchaseOrders', req.params.id);
    if (!current) throw notFound('Purchase order');
    const { status, approvedBy, rejectionReason, pendingApprovals, orderId, ...rest } = req.body || {};
    if (['approved', 'rejected', 'completed'].includes(current.status))
      throw conflict(`A ${current.status} purchase order can no longer be edited`);
    const patch = { ...rest };
    if (status) {
      if (!['draft', 'pending', 'cancelled'].includes(status)) throw forbidden('Use the approve/reject endpoints to decide an order');
      patch.status = status;
    }
    if (rest.items) { patch.items = await normalizeItems(rest.items, current.orderId); patch.totalAmount = sumTotal(patch.items); }
    const po = await store.patch('purchaseOrders', req.params.id, patch);
    await audit(req, 'UPDATE', 'purchaseOrders', po.orderId, { changed: Object.keys(patch) });
    res.json(po);
  });
  r.post('/purchase-orders/:id/approve', can('canApprovePurchaseOrders'), async (req, res) => {
    const po = await store.get('purchaseOrders', req.params.id);
    if (!po) throw notFound('Purchase order');
    if (po.status !== 'pending') throw conflict(`Only pending orders can be approved (current: ${po.status})`);
    const notes = req.body?.notes || 'Approved';
    const updated = await store.patch('purchaseOrders', po.orderId, {
      status: 'approved', approvedBy: req.user.name,
      pendingApprovals: po.pendingApprovals.map((a) => ({
        ...a, status: 'approved', approverName: req.user.name, actionDate: today(), notes,
      })),
    });
    await audit(req, 'APPROVE', 'purchaseOrders', po.orderId, { notes });
    res.json(updated);
  });
  r.post('/purchase-orders/:id/reject', can('canApprovePurchaseOrders'), async (req, res) => {
    const po = await store.get('purchaseOrders', req.params.id);
    if (!po) throw notFound('Purchase order');
    if (po.status !== 'pending') throw conflict(`Only pending orders can be rejected (current: ${po.status})`);
    const reason = String(req.body?.reason || '').trim();
    if (!reason) throw bad('A rejection reason is required');
    const updated = await store.patch('purchaseOrders', po.orderId, {
      status: 'rejected', rejectionReason: reason,
      pendingApprovals: po.pendingApprovals.map((a) => ({
        ...a, status: 'rejected', approverName: req.user.name, actionDate: today(), notes: reason,
      })),
    });
    await audit(req, 'REJECT', 'purchaseOrders', po.orderId, { reason });
    res.json(updated);
  });
  r.delete('/purchase-orders/:id', can('canApprovePurchaseOrders'), async (req, res) => {
    if (!await store.get('purchaseOrders', req.params.id)) throw notFound('Purchase order');
    await store.remove('purchaseOrders', req.params.id);
    await audit(req, 'DELETE', 'purchaseOrders', req.params.id, null);
    res.json({ message: 'Purchase order deleted' });
  });

  // ---------- Inventory ----------
  const stamp = (item) => ({ ...item, ...inventoryStatus(item) });
  r.get('/inventory/low-stock', can('canViewInventory'), async (_req, res) => {
    const items = await store.list('inventory');
    res.json(items
      .filter((i) => ['low-stock', 'out-of-stock'].includes(i.status))
      .map((i) => {
        const threshold = i.reorderLevel ?? Math.ceil(i.maxCapacity * 0.2);
        return {
          productId: i.productId, productName: i.itemName, currentStock: i.currentStock, threshold,
          recommendedOrderQty: i.recommendedOrderQty ?? Math.max(i.maxCapacity - i.currentStock, 0),
        };
      }));
  });
  crud('inventory', 'inventory', 'Inventory item', {
    view: can('canViewInventory'), write: can('canManageInventory'),
  }, {
    beforeCreate: async (b) => {
      required(b, ['itemName', 'currentStock', 'maxCapacity']);
      return stamp({ location: '', unit: 'piece', ...b, currentStock: num(b.currentStock, 'currentStock'), maxCapacity: num(b.maxCapacity, 'maxCapacity') });
    },
    beforeUpdate: async (b, current) => {
      const merged = { ...current, ...b };
      if (b.currentStock !== undefined && num(b.currentStock, 'currentStock') < 0) throw bad('currentStock cannot be negative');
      return { ...b, ...inventoryStatus(merged) };
    },
  });

  // ---------- Reorder requests ----------
  crud('reorder-requests', 'reorderRequests', 'Reorder request', {
    view: can('canViewReorders'), write: can('canCreateReorders'), remove: can('canCreateReorders'),
  }, {
    beforeCreate: async (b, req) => {
      required(b, ['productId', 'quantityNeeded']);
      const product = await store.get('products', b.productId);
      if (!product) throw bad('Unknown productId');
      if (num(b.quantityNeeded, 'quantityNeeded') <= 0) throw bad('quantityNeeded must be greater than 0');
      return {
        productName: product.productName, requestedBy: req.user.name, requestedOn: today(),
        justification: '', priority: 'medium', ...b,
        status: 'pending', // clients cannot choose the starting status
      };
    },
    beforeUpdate: (b) => { delete b.status; return b; },
  });
  const decideReorder = (action, from, to) => async (req, res) => {
    const rr = await store.get('reorderRequests', req.params.id);
    if (!rr) throw notFound('Reorder request');
    if (rr.status !== from) throw conflict(`Only ${from} requests can be ${action}d (current: ${rr.status})`);
    const updated = await store.patch('reorderRequests', rr.requestId, { status: to });
    await audit(req, action.toUpperCase(), 'reorderRequests', rr.requestId, null);
    res.json(updated);
  };
  r.post('/reorder-requests/:id/approve', can('canApprovePurchaseOrders'), decideReorder('approve', 'pending', 'approved'));
  r.post('/reorder-requests/:id/reject', can('canApprovePurchaseOrders'), decideReorder('reject', 'pending', 'rejected'));
  r.post('/reorder-requests/:id/convert', can('canApprovePurchaseOrders'), decideReorder('convert', 'approved', 'converted'));

  // ---------- Quotations ----------
  const quoteFilter = (rows, req) =>
    req.user.role === 'vendor' ? rows.filter((q) => q.supplierId === req.user.supplierId) : rows;
  crud('quotations', 'quotations', 'Quotation', {
    view: can('canViewQuotations'), write: can('canManageQuotations'),
  }, {
    filterList: quoteFilter,
    beforeCreate: async (b, req) => {
      required(b, ['supplierId']);
      const supplier = await store.get('suppliers', req.user.role === 'vendor' ? req.user.supplierId : b.supplierId);
      if (!supplier) throw bad('Unknown supplierId');
      const items = (b.items || []).map((it, i) => ({
        ...it, quotationItemId: i + 1,
        totalPrice: Math.round(num(it.quantity, 'quantity') * num(it.unitPrice, 'unitPrice') * 100) / 100,
      }));
      return {
        rfqNumber: `RFQ-${new Date().getFullYear()}-${String(await store.count('quotations') + 1).padStart(3, '0')}`,
        deliveryTimeline: '', validityDate: '', ...b, supplierId: supplier.supplierId,
        supplierName: supplier.supplierName, items, status: 'pending', submittedOn: today(),
        totalPrice: items.reduce((s, i) => s + i.totalPrice, 0) || num(b.totalPrice ?? 0, 'totalPrice'),
      };
    },
    afterCreate: async (row) => {
      const items = row.items.map((i) => ({ ...i, quotationId: row.quotationId }));
      return await store.patch('quotations', row.quotationId, { items });
    },
    beforeUpdate: (b) => { delete b.status; return b; },
  });
  const decideQuote = (to) => async (req, res) => {
    const q = await store.get('quotations', req.params.id);
    if (!q) throw notFound('Quotation');
    if (q.status !== 'pending') throw conflict(`Only pending quotations can be decided (current: ${q.status})`);
    const updated = await store.patch('quotations', q.quotationId, { status: to });
    await audit(req, to === 'accepted' ? 'ACCEPT' : 'REJECT', 'quotations', q.quotationId, null);
    res.json(updated);
  };
  r.post('/quotations/:id/accept', can('canApprovePurchaseOrders'), decideQuote('accepted'));
  r.post('/quotations/:id/reject', can('canApprovePurchaseOrders'), decideQuote('rejected'));

  // ---------- Invoices ----------
  const invoiceFilter = (rows, req) =>
    req.user.role === 'vendor' ? rows.filter((i) => i.supplierId === req.user.supplierId) : rows;
  crud('invoices', 'invoices', 'Invoice', {
    view: can('canViewInvoices'), write: can('canManageInvoices'),
  }, {
    filterList: invoiceFilter,
    beforeCreate: async (b) => {
      required(b, ['purchaseOrderId', 'supplierId', 'amount']);
      const supplier = await store.get('suppliers', b.supplierId);
      if (!supplier) throw bad('Unknown supplierId');
      if (!await store.get('purchaseOrders', b.purchaseOrderId)) throw bad('Unknown purchaseOrderId');
      const n = (await store.count('invoices')) + 1;
      return {
        invoiceNumber: `INV-${new Date().getFullYear()}-${String(n).padStart(4, '0')}`,
        issuedDate: today().slice(0, 10), dueDate: '', ...b, amount: num(b.amount, 'amount'),
        supplierName: supplier.supplierName, status: 'pending',
      };
    },
    beforeUpdate: (b) => { delete b.status; delete b.paymentDate; return b; },
  });
  r.post('/invoices/:id/pay', can('canApprovePayments'), async (req, res) => {
    const inv = await store.get('invoices', req.params.id);
    if (!inv) throw notFound('Invoice');
    if (inv.status === 'paid') throw conflict('Invoice is already paid');
    if (inv.status === 'cancelled') throw conflict('A cancelled invoice cannot be paid');
    const updated = await store.patch('invoices', inv.invoiceId, {
      status: 'paid', paymentDate: req.body?.paymentDate || today().slice(0, 10),
      approvedBy: req.user.name, notes: req.body?.notes || inv.notes,
    });
    await audit(req, 'PAY', 'invoices', inv.invoiceId, { amount: inv.amount });
    res.json(updated);
  });

  // ---------- Budgets ----------
  r.get('/budgets', can('canViewBudgets'), async (_req, res) => res.json(await store.list('budgets')));
  r.put('/budgets/:id', can('canManageBudgets'), async (req, res) => {
    const current = await store.get('budgets', req.params.id);
    if (!current) throw notFound('Budget');
    const merged = { ...current, ...req.body };
    merged.allocatedBudget = num(merged.allocatedBudget, 'allocatedBudget');
    merged.committedSpend = num(merged.committedSpend, 'committedSpend');
    merged.variance = merged.allocatedBudget - merged.committedSpend;
    const row = await store.replace('budgets', req.params.id, merged);
    await audit(req, 'UPDATE', 'budgets', row.id, null);
    res.json(row);
  });

  // ---------- Users (IT admin) ----------
  const userRow = (u) => ({
    id: u.id, name: u.name, email: u.email, role: u.role, department: u.department,
    active: !!u.active, supplierId: u.supplier_id, lastLogin: u.last_login, createdAt: u.created_at,
  });
  r.get('/users', can('canManageUsers'), async (_req, res) =>
    res.json((await db.all('SELECT * FROM users ORDER BY id')).map(userRow)));
  r.post('/users', can('canManageUsers'), async (req, res) => {
    const b = req.body || {};
    required(b, ['name', 'email', 'role']);
    oneOf(b.role, ROLES, 'role');
    const password = b.password || 'Password@123';
    if (String(password).length < 8) throw bad('Password must be at least 8 characters');
    if (await db.get('SELECT 1 FROM users WHERE email = ?', b.email)) throw conflict('A user with this email already exists');
    const info = await db.run(
      'INSERT INTO users (name,email,password_hash,role,department,supplier_id,active) VALUES (?,?,?,?,?,?,?)',
      b.name, b.email, bcrypt.hashSync(String(password), config.bcryptRounds), b.role,
      b.department || '', b.supplierId ?? null, b.active === false ? 0 : 1);
    await audit(req, 'CREATE', 'users', info.lastID, { role: b.role });
    res.status(201).json(userRow(await db.get('SELECT * FROM users WHERE id = ?', info.lastID)));
  });
  r.put('/users/:id', can('canManageUsers'), async (req, res) => {
    const cur = await db.get('SELECT * FROM users WHERE id = ?', req.params.id);
    if (!cur) throw notFound('User');
    const b = req.body || {};
    if (b.role) oneOf(b.role, ROLES, 'role');
    if (Number(req.params.id) === req.user.id && (b.active === false || (b.role && b.role !== cur.role)))
      throw conflict('You cannot deactivate or change the role of your own account');
    await db.run('UPDATE users SET name=?, email=?, role=?, department=?, supplier_id=?, active=? WHERE id=?',
      b.name ?? cur.name, b.email ?? cur.email, b.role ?? cur.role, b.department ?? cur.department,
      b.supplierId !== undefined ? b.supplierId : cur.supplier_id,
      b.active === undefined ? cur.active : b.active ? 1 : 0, cur.id);
    if (b.password) {
      if (String(b.password).length < 8) throw bad('Password must be at least 8 characters');
      await db.run('UPDATE users SET password_hash = ? WHERE id = ?', bcrypt.hashSync(String(b.password), config.bcryptRounds), cur.id);
    }
    await audit(req, 'UPDATE', 'users', cur.id, { changed: Object.keys(b).filter((k) => k !== 'password') });
    res.json(userRow(await db.get('SELECT * FROM users WHERE id = ?', cur.id)));
  });
  r.delete('/users/:id', can('canManageUsers'), async (req, res) => {
    if (Number(req.params.id) === req.user.id) throw conflict('You cannot delete your own account');
    const info = await db.run('DELETE FROM users WHERE id = ?', req.params.id);
    if (!info.changes) throw notFound('User');
    await audit(req, 'DELETE', 'users', req.params.id, null);
    res.json({ message: 'User deleted' });
  });

  // ---------- Audit log ----------
  r.get('/audit-logs', can('canAccessAuditLogs'), async (req, res) => {
    const limit = Math.min(Number(req.query.limit) || 100, 500);
    res.json(await db.all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?', limit));
  });

  return r;
}

module.exports = { buildRouter };
