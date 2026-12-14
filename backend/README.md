# ProcureMax backend

Express + SQLite (better-sqlite3) + JWT. No external services needed.

```bash
cp .env.example .env
npm install
npm start          # http://localhost:8080/api
npm run dev        # auto-restart on change
npm run seed       # wipe and reseed demo data
npm test
```

## Configuration (`.env`)

| Variable | Default | Notes |
|---|---|---|
| `PORT` | 8080 | |
| `JWT_SECRET` | dev value | **Set a random 32+ char value in production** (the server refuses to start in production without it) |
| `JWT_EXPIRES_IN` | 8h | |
| `DB_PATH` | ./data/procuremax.db | SQLite file |
| `CORS_ORIGINS` | localhost:3000, localhost:5173 | comma separated |
| `AUTO_SEED` | true | seed demo data when the users table is empty |

## Auth

`POST /api/auth/login {email,password}` returns `{token,user,permissions}`. Send `Authorization: Bearer <token>`
on every other call. `GET /api/auth/me` returns the current user; `POST /api/auth/change-password` changes the password.
Role/permission checks mirror `frontend/src/lib/roleContext.tsx` and are enforced here on every route.

## Endpoints (all under `/api`, all need a token except health and login)

| Area | Endpoints |
|---|---|
| Health | `GET /health` (public) |
| Dashboard | `GET /dashboard/stats` |
| Suppliers | `GET/POST /suppliers`, `GET/PUT/DELETE /suppliers/:id` |
| Categories, Products | `GET/POST /categories`, `/products`; `GET/PUT/DELETE .../:id` |
| Purchase orders | `GET/POST /purchase-orders`, `GET/PUT/DELETE /purchase-orders/:id`, `POST /purchase-orders/:id/approve`, `POST .../reject {reason}` |
| Inventory | `GET/POST /inventory`, `GET /inventory/low-stock`, `GET/PUT/DELETE /inventory/:id` |
| Reorder requests | `GET/POST /reorder-requests`, `PUT/DELETE /:id`, `POST /:id/approve`, `/reject`, `/convert` |
| Quotations | `GET/POST /quotations`, `PUT/DELETE /:id`, `POST /:id/accept`, `/reject` |
| Invoices | `GET/POST /invoices`, `PUT/DELETE /:id`, `POST /invoices/:id/pay {paymentDate,notes}` |
| Budgets | `GET /budgets`, `PUT /budgets/:id` |
| Users (IT admin) | `GET/POST /users`, `PUT/DELETE /users/:id` |
| Audit log (IT admin) | `GET /audit-logs?limit=100` |

Errors are JSON: `{ "message": "..." }` with the usual 400/401/403/404/409 status codes.

## Notes

- Purchase-order totals, line totals, IDs and approval records are computed server-side; clients cannot set a
  record's status directly (use the approve/reject/convert/accept/pay endpoints).
- Vendors only see purchase orders, quotations and invoices for their own supplier (`users.supplier_id`).
- Every create/update/delete/approval is written to `audit_logs`.
- New users created by an IT admin get the initial password `Password@123` unless one is supplied.
