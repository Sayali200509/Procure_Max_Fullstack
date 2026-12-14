# ProcureMax

Industrial purchase-management app: React (Vite) frontend + Node/Express/SQLite backend.

## Run it

Requires Node 18+ (Node 20+ recommended).

```bash
# 1) Backend  -> http://localhost:8080/api
cd backend
cp .env.example .env        # (Windows: copy .env.example .env)
npm install
npm start                   # creates data/procuremax.db and seeds demo data on first run

# 2) Frontend -> http://localhost:3000
cd ../frontend
npm install
npm run dev
```

The frontend talks to `http://localhost:8080/api` by default. To change it, copy `frontend/.env.example`
to `frontend/.env` and edit `VITE_API_URL`.

## Demo logins

Every seeded account uses the password **`Password@123`**.

| Role | Email |
|---|---|
| Purchase Manager | michael.chen@procuremax.com |
| Inventory Officer | david.miller@procuremax.com |
| Account Manager | sarah.johnson@procuremax.com |
| Vendor (TechPro Solutions) | sales@techpro.com |
| IT Admin | admin@procuremax.com |

(`emily.davis@procuremax.com` is seeded as a deactivated user.) Change these passwords before any real use.

## Reset demo data

```bash
cd backend && npm run seed     # deletes data/procuremax.db and re-seeds
```

## Tests

```bash
cd backend && npm test         # 16 API tests (auth, permissions, workflows)
```

## Layout

- `frontend/` - React UI (unchanged look and feel; data now comes from the API)
- `backend/` - Express API, SQLite database, JWT auth. See `backend/README.md` for the endpoint list
- `docs/` - project notes and decision log
