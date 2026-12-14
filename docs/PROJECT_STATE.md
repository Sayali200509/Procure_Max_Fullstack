# ProcureMax project state

Updated: 2026-09-21

## Really implemented

### Backend

- NestJS application bootstrap with a global `/api` prefix.
- Helmet, explicit CORS configuration, validation pipes, Swagger in non-production environments, and a global HTTP exception filter.
- Environment validation for database, Supabase, JWT, port, and CORS settings.
- Prisma 5.22.0 is pinned for both `prisma` and `@prisma/client`.
- PostgreSQL schema for organizations, users, suppliers, purchase orders, and inventory items, including the documented role and purchase-order enums.
- Prisma connection lifecycle and a database-backed health endpoint at `GET /api/health`.
- Unit coverage for the base controller and HTTP exception behavior.

### Frontend

- Vite/React UI with dashboard, purchase orders, suppliers, inventory, reorder, quotation, invoice, budget, settings, and profile views.
- Client-side role and permission presentation for the five documented roles.
- Reusable UI components and mock-data-backed state management.
- A typed API client containing endpoint wrappers, but these wrappers are not the data source for the rendered modules.

### Repository and automation

- Root ignore rules exclude secrets and generated dependencies/output.
- Root CI runs backend lint, build, and test plus the existing frontend build.
- Project decisions are recorded in `docs/decisions.md`.

## Configured but not implemented

- Supabase Auth variables and JWT settings exist in `.env.example`, but there is no Supabase client, JWT verification guard, auth controller, or session integration.
- Swagger and security middleware are configured, but there are no business controllers or protected routes for procurement operations.
- The Prisma schema is present, but no migrations or seed workflow are committed.
- The frontend API client describes categories, suppliers, products, and purchase-order endpoints that do not exist in the current NestJS backend.
- The frontend role map hides or shows UI actions, but backend authorization and organization isolation are not yet present.
- Audit logging, attachments/storage, and the documented Prisma organization-scoping extension are decisions only.

## Half-finished

- The backend foundation is ready for auth and domain modules, but currently exposes only the base controller and health check.
- The UI is broad and interactive, but all module mutations remain in-memory mock state and are lost on reload.
- Database configuration targets Supabase/PostgreSQL, while local development still depends on completing the migration and seed workflow.
- The frontend and backend use different domain models and ID conventions, so the API contract is not yet aligned.

## Recommended next steps

1. Implement Supabase token verification and `GET /auth/me`, then add backend role guards using database-backed roles.
2. Add organization context and systematic `organizationId` filtering before exposing business data.
3. Add Prisma migrations, seed data, and integration tests for tenant isolation and authorization.
4. Implement one secured vertical slice (suppliers or purchase orders) with DTOs, validation, audit logging, and tests.
5. Replace the corresponding frontend mock context with the secured backend API and Supabase session flow.
6. Align the remaining frontend API types and backend schema before enabling additional modules.

## Update 2026-10-13 - working backend added

- `backend/` is now an Express + SQLite + JWT API (see `backend/README.md`). The earlier NestJS foundation is kept in `backend_nestjs_legacy/`.
- The frontend now signs in against `/api/auth/login` and loads/saves all modules (purchase orders, suppliers, inventory,
  reorder requests, quotations, invoices, budgets, users) through the API; data persists across reloads.
- Not done: Supabase Auth, Prisma/Postgres, multi-tenant `organizationId`, file attachments, a PO created from a converted reorder request.
