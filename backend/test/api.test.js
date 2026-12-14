process.env.AUTO_SEED = 'true';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp } = require('../src/app');

let app, server, base;
const tokens = {};

async function call(method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let json = null;
  try { json = await res.json(); } catch { /* empty */ }
  return { status: res.status, body: json };
}
const login = async (email) => (await call('POST', '/api/auth/login', { body: { email, password: 'Password@123' } })).body.token;

before(async () => {
  app = await createApp({ dbPath: ':memory:' });
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://localhost:${server.address().port}`;
  tokens.pm = await login('michael.chen@procuremax.com');
  tokens.io = await login('david.miller@procuremax.com');
  tokens.am = await login('sarah.johnson@procuremax.com');
  tokens.vendor = await login('sales@techpro.com');
  tokens.admin = await login('admin@procuremax.com');
});
after(async () => {
  if (server) {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
  if (app) await app.locals.db.close();
});

test('health is public', async () => {
  const r = await call('GET', '/api/health');
  assert.equal(r.status, 200);
  assert.equal(r.body.database, 'connected');
});

test('login rejects bad credentials and inactive users', async () => {
  assert.equal((await call('POST', '/api/auth/login', { body: { email: 'michael.chen@procuremax.com', password: 'nope' } })).status, 401);
  assert.equal((await call('POST', '/api/auth/login', { body: { email: 'emily.davis@procuremax.com', password: 'Password@123' } })).status, 403);
});

test('protected routes need a token', async () => {
  assert.equal((await call('GET', '/api/suppliers')).status, 401);
  assert.equal((await call('GET', '/api/suppliers', { token: 'garbage' })).status, 401);
});

test('/auth/me returns role permissions', async () => {
  const r = await call('GET', '/api/auth/me', { token: tokens.pm });
  assert.equal(r.body.user.role, 'purchase-manager');
  assert.equal(r.body.permissions.canApprovePurchaseOrders, true);
});

test('role permissions are enforced server-side', async () => {
  assert.equal((await call('GET', '/api/inventory', { token: tokens.pm })).status, 403);
  assert.equal((await call('GET', '/api/inventory', { token: tokens.io })).status, 200);
  assert.equal((await call('POST', '/api/suppliers', { token: tokens.io, body: { supplierName: 'X', email: 'x@x.com' } })).status, 403);
  assert.equal((await call('GET', '/api/users', { token: tokens.pm })).status, 403);
});

test('supplier CRUD + validation + delete guard', async () => {
  assert.equal((await call('POST', '/api/suppliers', { token: tokens.pm, body: { supplierName: 'No Email' } })).status, 400);
  const created = await call('POST', '/api/suppliers', { token: tokens.pm, body: { supplierName: 'Acme', email: 'a@acme.com' } });
  assert.equal(created.status, 201);
  const id = created.body.supplierId;
  const upd = await call('PUT', `/api/suppliers/${id}`, { token: tokens.pm, body: { phone: '123' } });
  assert.equal(upd.body.phone, '123');
  assert.equal((await call('DELETE', `/api/suppliers/${id}`, { token: tokens.pm })).status, 200);
  assert.equal((await call('GET', `/api/suppliers/${id}`, { token: tokens.pm })).status, 404);
  // supplier 1 has purchase orders -> cannot delete
  assert.equal((await call('DELETE', '/api/suppliers/1', { token: tokens.pm })).status, 409);
});

test('purchase order lifecycle: create -> approve; totals computed by server', async () => {
  const created = await call('POST', '/api/purchase-orders', { token: tokens.io, body: {
    supplierId: 1, deliveryDate: '2026-12-01', priority: 'high',
    items: [{ productId: 1, quantity: 2 }, { productId: 6, quantity: 10, unitPrice: 11 }],
  } });
  assert.equal(created.status, 201);
  assert.equal(created.body.totalAmount, 2 * 1200 + 10 * 11);
  assert.equal(created.body.status, 'pending');
  const id = created.body.orderId;
  assert.ok(id > 1006);

  // inventory officer cannot approve
  assert.equal((await call('POST', `/api/purchase-orders/${id}/approve`, { token: tokens.io })).status, 403);
  const approved = await call('POST', `/api/purchase-orders/${id}/approve`, { token: tokens.pm, body: { notes: 'ok' } });
  assert.equal(approved.body.status, 'approved');
  assert.equal(approved.body.approvedBy, 'Michael Chen');
  // can't approve twice
  assert.equal((await call('POST', `/api/purchase-orders/${id}/approve`, { token: tokens.pm })).status, 409);
});

test('purchase order rejection needs a reason; empty items rejected', async () => {
  assert.equal((await call('POST', '/api/purchase-orders', { token: tokens.io, body: { supplierId: 1, items: [] } })).status, 400);
  const po = (await call('POST', '/api/purchase-orders', { token: tokens.io, body: { supplierId: 2, items: [{ productId: 2, quantity: 5 }] } })).body;
  assert.equal((await call('POST', `/api/purchase-orders/${po.orderId}/reject`, { token: tokens.pm, body: {} })).status, 400);
  const rej = await call('POST', `/api/purchase-orders/${po.orderId}/reject`, { token: tokens.pm, body: { reason: 'Too costly' } });
  assert.equal(rej.body.status, 'rejected');
  assert.equal(rej.body.rejectionReason, 'Too costly');
});

test('vendor only sees their own purchase orders and invoices', async () => {
  const pos = (await call('GET', '/api/purchase-orders', { token: tokens.vendor })).body;
  assert.ok(pos.length > 0);
  assert.ok(pos.every((p) => p.supplierId === 1));
  const all = (await call('GET', '/api/purchase-orders', { token: tokens.pm })).body;
  assert.ok(all.length > pos.length);
  const other = all.find((p) => p.supplierId !== 1);
  assert.equal((await call('GET', `/api/purchase-orders/${other.orderId}`, { token: tokens.vendor })).status, 404);
  const inv = (await call('GET', '/api/invoices', { token: tokens.vendor })).body;
  assert.ok(inv.every((i) => i.supplierId === 1));
});

test('inventory status is derived from stock level; low-stock endpoint', async () => {
  const upd = await call('PUT', '/api/inventory/1', { token: tokens.io, body: { currentStock: 0 } });
  assert.equal(upd.body.status, 'out-of-stock');
  assert.equal(upd.body.alertTriggered, true);
  const back = await call('PUT', '/api/inventory/1', { token: tokens.io, body: { currentStock: 60 } });
  assert.equal(back.body.status, 'in-stock');
  assert.equal((await call('PUT', '/api/inventory/1', { token: tokens.io, body: { currentStock: -5 } })).status, 400);
  const low = await call('GET', '/api/inventory/low-stock', { token: tokens.io });
  assert.ok(low.body.some((p) => p.productId === 6));
});

test('reorder workflow: create -> approve -> convert', async () => {
  const rr = await call('POST', '/api/reorder-requests', { token: tokens.io, body: { productId: 4, quantityNeeded: 40, status: 'approved' } });
  assert.equal(rr.status, 201);
  assert.equal(rr.body.status, 'pending'); // client can't pick status
  const id = rr.body.requestId;
  assert.equal((await call('POST', `/api/reorder-requests/${id}/convert`, { token: tokens.pm })).status, 409);
  assert.equal((await call('POST', `/api/reorder-requests/${id}/approve`, { token: tokens.pm })).body.status, 'approved');
  assert.equal((await call('POST', `/api/reorder-requests/${id}/convert`, { token: tokens.pm })).body.status, 'converted');
});

test('quotation accept/reject', async () => {
  const q = (await call('GET', '/api/quotations', { token: tokens.pm })).body.find((x) => x.status === 'pending');
  assert.ok(q);
  assert.equal((await call('POST', `/api/quotations/${q.quotationId}/accept`, { token: tokens.vendor })).status, 403);
  assert.equal((await call('POST', `/api/quotations/${q.quotationId}/accept`, { token: tokens.pm })).body.status, 'accepted');
});

test('invoice payment recorded by account manager only', async () => {
  const inv = (await call('GET', '/api/invoices', { token: tokens.am })).body.find((i) => i.status === 'pending' || i.status === 'overdue');
  assert.ok(inv);
  assert.equal((await call('POST', `/api/invoices/${inv.invoiceId}/pay`, { token: tokens.pm })).status, 403);
  const paid = await call('POST', `/api/invoices/${inv.invoiceId}/pay`, { token: tokens.am, body: { paymentDate: '2026-10-01', notes: 'wire' } });
  assert.equal(paid.body.status, 'paid');
  assert.equal(paid.body.paymentDate, '2026-10-01');
  assert.equal((await call('POST', `/api/invoices/${inv.invoiceId}/pay`, { token: tokens.am })).status, 409);
});

test('budget variance recomputed on update', async () => {
  const r = await call('PUT', '/api/budgets/1', { token: tokens.am, body: { committedSpend: 100000 } });
  assert.equal(r.body.variance, r.body.allocatedBudget - 100000);
});

test('user management + audit log (IT admin)', async () => {
  const created = await call('POST', '/api/users', { token: tokens.admin, body: { name: 'New Guy', email: 'new@procuremax.com', role: 'vendor' } });
  assert.equal(created.status, 201);
  assert.equal(created.body.password_hash, undefined);
  assert.equal((await call('POST', '/api/users', { token: tokens.admin, body: { name: 'Dup', email: 'NEW@procuremax.com', role: 'vendor' } })).status, 409);
  assert.equal((await call('POST', '/api/users', { token: tokens.admin, body: { name: 'Bad', email: 'b@b.com', role: 'god' } })).status, 400);
  assert.equal((await call('POST', '/api/auth/login', { body: { email: 'new@procuremax.com', password: 'Password@123' } })).status, 200);
  assert.equal((await call('DELETE', `/api/users/${created.body.id}`, { token: tokens.admin })).status, 200);
  const logs = await call('GET', '/api/audit-logs', { token: tokens.admin });
  assert.ok(logs.body.some((l) => l.action === 'CREATE' && l.entity === 'users'));
  assert.ok(logs.body.some((l) => l.action === 'APPROVE'));
});

test('unknown endpoint -> 404 JSON, bad JSON -> 400', async () => {
  assert.equal((await call('GET', '/api/nope', { token: tokens.pm })).status, 404);
  const res = await fetch(base + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{bad' });
  assert.equal(res.status, 400);
});
