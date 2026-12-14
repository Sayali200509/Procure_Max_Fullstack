# Architecture Decision Records

## ADR-001: Authentication Strategy

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to choose between Supabase Auth, custom JWT, or hybrid approach for user authentication in the ProcureMax system.

**Decision:** Use Supabase Auth as the sole identity provider. The backend NEVER signs its own JWTs. It verifies the Supabase JWT (via JWKS/secret), then loads the user's role, organization, and vendor link from our User table. The database is the source of truth for role and permissions; we do not trust role claims in the token. Optionally mirror the role into app_metadata for convenience only.

**Consequences:**
- Positive: Leverages Supabase's robust auth infrastructure, reduces backend complexity
- Positive: Single source of truth for user data in our database
- Positive: Automatic session management by Supabase client
- Negative: Dependency on Supabase Auth service availability
- Negative: Additional network call to load user roles on each request

---

## ADR-002: Row-Level Security Strategy

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to define RLS policy strategy for PostgreSQL database to ensure data security while allowing backend access.

**Decision:** Enable RLS on every table with NO policies. This creates a deny-all for the anon and authenticated roles, so Supabase's auto-generated REST API cannot read any table. Prisma connects with the database owner role, which bypasses RLS, so the backend is unaffected. Never expose the service-role key to the frontend. The frontend uses Supabase only for auth (anon key), never for data access. Do not write per-role RLS policies.

**Consequences:**
- Positive: Complete isolation of Supabase REST API from our data
- Positive: Backend has full access via database owner role
- Positive: Simplifies security model (all auth in backend)
- Negative: Cannot use Supabase REST API for any data operations
- Negative: All data access must go through our backend APIs

---

## ADR-003: Multi-Tenancy Architecture

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to implement multi-tenant architecture for organizations while ensuring data isolation and security.

**Decision:** Use Option B: Explicit organizationId filtering made systematic. organizationId is a column on every tenant table and is derived from the authenticated user, never from request input. Enforce it centrally with a Prisma client extension (or a base repository) that injects organizationId from request context (nestjs-cls/AsyncLocalStorage), so individual queries cannot forget it. Add e2e tests proving Org A can never read or write Org B's data. Vendor users are additionally scoped to their own supplier record. No schema-per-tenant approach.

**Consequences:**
- Positive: Systematic enforcement prevents accidental data leaks
- Positive: Clear data model with explicit organization scoping
- Positive: Easier to debug and understand data access patterns
- Negative: Requires careful implementation of Prisma extension
- Negative: Additional overhead on every database query
- Negative: More complex database schema with organizationId everywhere

---

## ADR-004: Audit Logging Strategy

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to implement comprehensive audit logging for security, compliance, and debugging purposes.

**Decision:** Implement a global interceptor plus an @Audit() decorator that records every state-changing API action (create/update/delete/status transitions) with actor, org, action, entity, entityId, timestamp, IP. For sensitive actions (PO approvals, payments, budget changes, user and role changes) also store before/after JSON snapshots. Also log login failures and permission denials. The table is append-only: no update or delete endpoints, and revoke UPDATE/DELETE in a migration. IT_ADMIN has read-only access via GET /audit-logs.

**Consequences:**
- Positive: Complete audit trail for all critical operations
- Positive: Before/after snapshots for sensitive operations
- Positive: Immutable audit log prevents tampering
- Positive: Helps with debugging and compliance requirements
- Negative: Additional storage requirements for audit data
- Negative: Performance overhead on every mutation operation
- Negative: Need to manage audit log retention and cleanup

---

## ADR-005: Frontend Authentication Integration

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Frontend currently has mock authentication; need to integrate with Supabase Auth while maintaining existing UI structure.

**Decision:** Replace the auth SOURCE, keep the UI structure. Swap the mock login for Supabase Auth (supabase-js, session handled there). Refactor RoleContext to load role and permissions from GET /auth/me. Keep the existing 19 permission names, sidebar, and AccessDenied components. This is refactoring, not a rewrite. Frontend checks are UX only; the backend enforces security.

**Consequences:**
- Positive: Minimal UI changes required
- Positive: Leverages existing permission system structure
- Positive: Clear separation of UX permissions vs backend enforcement
- Negative: Requires refactoring of RoleContext
- Negative: Additional API call to /auth/me on session load
- Negative: Need to handle Supabase session state management

---

## ADR-006: Storage Strategy

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to define file storage strategy for documents, images, and other binary data in the system.

**Decision:** Option D, but phased. MVP scope is private-bucket attachments for invoices, quotations, and POs only: uploads go through the backend, which validates type (PDF/PNG/JPG) and size (10 MB), and downloads use short-lived signed URLs after a permission check. Avatars and product images come later; do not build them now.

**Consequences:**
- Positive: Phased approach allows focus on core functionality first
- Positive: Backend validation ensures security and consistency
- Positive: Short-lived signed URLs for secure downloads
- Negative: Additional complexity for file upload/download flows
- Negative: Need to implement file validation logic
- Negative: Deferred features may require architecture changes later

---

## ADR-007: Implementation Order

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to define implementation order to ensure security is built in from the start rather than bolted on later.

**Decision:** Foundation first as one PR series (foundation, auth+RBAC, schema including AuditLog, audit interceptor, multi-tenant extension). After that, vertical slices with security built into each slice (guards, org scoping, audit, tests), never bolted on afterward. Do not implement any business API before auth and org scoping exist.

**Consequences:**
- Positive: Security built-in from the ground up
- Positive: Clear, systematic implementation approach
- Positive: Easier to test and validate security measures
- Negative: Longer time before any business functionality is visible
- Negative: Requires careful planning of foundation components
- Negative: May delay delivery of user-facing features

---

## Implementation Principles

Going forward, the following principles apply:

1. **Decision Making:** Only stop and ask when BLOCKED by something not covered in docs/decisions.md or docs/permission-matrix.md
2. **Conventional Choices:** When requirements are ambiguous, make the most conventional choice, note it in docs/decisions.md, and continue
3. **Security-First:** Stop and ask only when the choice is security-critical or irreversible (data loss, money handling)
4. **Documentation First:** Check docs/decisions.md first when requirements are ambiguous
5. **Continuous Documentation:** Record all architectural decisions in ADR format

---

## ADR-008: Prisma Configuration Import

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Prisma config file had import error using '@prisma/cli' which doesn't exist in current Prisma version.

**Decision:** Remove prisma.config.ts entirely and use traditional schema.prisma configuration. This is the conventional choice for Prisma 5.x stable version.

**Consequences:**
- Positive: Simplified configuration
- Positive: No extra config file needed
- Positive: Stable and well-documented approach
- Negative: None noted

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Prisma config file had import error using '@prisma/cli' which doesn't exist in current Prisma version.

**Decision:** Remove the import entirely and use a plain object export for prisma.config.ts. This is the conventional choice for current Prisma versions.

**Consequences:**
- Positive: Fixes compilation error
- Positive: Simpler configuration without import dependencies
- Negative: None noted

---

## ADR-009: Database URL Configuration

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to configure Prisma to work with Supabase PostgreSQL using both pooled and direct connections.

**Decision:** Use both DATABASE_URL (pooled connection for runtime) and DIRECT_URL (direct connection for migrations) in Prisma schema. Downgrade to Prisma 5.22.0 due to Prisma 7.x configuration errors. Pin to exact version for stability. This is the conventional choice for Supabase integration as recommended by Prisma documentation.

**Error that forced downgrade:**
```
Error: Prisma schema validation - (get-config wasm)
Error code: P1012
error: The datasource property `url` is no longer supported in schema files. Move connection URLs for Migrate to `prisma.config.ts` and pass either `adapter` for a direct database connection or `accelerateUrl` for Accelerate to the `PrismaClient` constructor.
```

**Pinned Version:** `@prisma/client@5.22.0` and `prisma@5.22.0`

**Revisit Note:** Revisit Prisma 7.x upgrade in hardening phase after foundation is stable and Prisma 7 configuration patterns are more mature.

**Consequences:**
- Positive: Optimized connection pooling for runtime performance
- Positive: Direct connection for migration operations
- Positive: Follows Supabase best practices
- Positive: Stable, well-documented Prisma version
- Positive: Proven compatibility with NestJS ecosystem
- Negative: Requires two database URL environment variables
- Negative: Using older stable version instead of latest
- Negative: Manual configuration instead of new Prisma 7 features

---

## ADR-010: Logger Configuration

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to configure Pino logger with nestjs-pino package.

**Decision:** Use pinoHttp instead of pino in LoggerModule.forRoot() configuration. This is the conventional choice for nestjs-pino integration.

**Consequences:**
- Positive: Correct configuration for nestjs-pino
- Positive: Proper HTTP request logging
- Negative: None noted

---

## ADR-011: Environment Variable Loading

**Date:** 2026-09-21
**Status:** Accepted
**Context:** NestJS ConfigModule not loading environment variables properly, causing DATABASE_URL to be undefined.

**Decision:** Use dotenv/config at the top of main.ts to ensure environment variables are loaded before application initialization. This is the conventional choice for simple Node.js applications.

**Consequences:**
- Positive: Ensures environment variables are available early
- Positive: Simple and reliable approach
- Negative: Manual dotenv import instead of relying solely on NestJS ConfigModule

---

## ADR-012: Health Check Response Codes

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Health endpoint needs to properly indicate service degradation when database is unavailable.

**Decision:** Return HTTP 503 (Service Unavailable) when database is unreachable instead of 200 with degraded status. This is the conventional choice for health check endpoints per HTTP standards.

**Consequences:**
- Positive: Proper HTTP semantics for health checks
- Positive: Load balancers can detect unhealthy services
- Positive: Monitoring systems get accurate status
- Negative: None noted

---

## ADR-013: Production Fail-Fast

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Application should not start in production mode without critical dependencies like database.

**Decision:** Fail fast at boot time in NODE_ENV=production if database connection fails. In development, allow degraded mode for easier debugging. This is the conventional choice for production applications.

**Consequences:**
- Positive: Prevents production deployment with broken dependencies
- Positive: Early failure prevents cascading issues
- Positive: Clearer debugging in production
- Negative: More difficult local development if DB unavailable

---

## ADR-014: Environment Variable Validation

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to ensure all required environment variables are present and valid before application starts.

**Decision:** Implement comprehensive environment variable validation at application startup with clear error messages. This is the conventional choice for configuration management.

**Consequences:**
- Positive: Early detection of configuration issues
- Positive: Clear error messages for missing/invalid variables
- Positive: Type safety for environment configuration
- Negative: Additional startup overhead
- Negative: More configuration to maintain

---

## ADR-015: Swagger in Production

**Date:** 2026-09-21
**Status:** Accepted
**Context:** API documentation should not be exposed in production environments for security reasons.

**Decision:** Disable Swagger/OpenAPI documentation when NODE_ENV=production. This is the conventional choice for production security.

**Consequences:**
- Positive: Reduces attack surface in production
- Positive: Prevents information disclosure
- Positive: Follows security best practices
- Negative: No API documentation available in production
- Negative: Need alternative documentation solution

---

## ADR-016: Security Header Redaction

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Logging should not expose sensitive authentication information in logs.

**Decision:** Configure Pino logger to redact authorization, cookie, and API key headers from logs. This is the conventional choice for security logging.

**Consequences:**
- Positive: Prevents credential leakage in logs
- Positive: Improves security posture
- Positive: Follows logging security best practices
- Negative: Harder to debug authentication issues in logs

---

## ADR-017: Prisma Client Constructor Configuration

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Prisma 5.x doesn't automatically use environment variables from schema.prisma when instantiating PrismaClient in NestJS.

**Decision:** Pass DATABASE_URL explicitly using `datasourceUrl` parameter to PrismaClient constructor in the service. This is the conventional choice for NestJS + Prisma integration.

**Consequences:**
- Positive: Explicit configuration clarity
- Positive: Works with NestJS dependency injection

- Positive: Consistent with NestJS patterns
- Negative: Slightly more verbose configuration
- Negative: Manual environment variable passing

---

## ADR-018: Exception Filter Response Handling

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Global exception filter was discarding original HttpException details and replacing with generic message.

**Decision:** Update exception filter to preserve HttpException response details (message, validation errors) and only add timestamp/path metadata. For unknown errors in production, return generic 500 without stack traces or internal messages. This is the conventional choice for API error handling.

**Consequences:**
- Positive: Client receives meaningful error messages
- Positive: Validation errors include per-field messages
- Positive: Production security maintained with generic errors
- Positive: Consistent error response structure
- Negative: More complex exception handling logic

---

## ADR-019: CI Pipeline Status

**Date:** 2026-09-21
**Status:** Accepted
**Context:** GitHub Actions CI pipeline configured for automated quality checks.

**Decision:** GitHub Actions workflow is configured in `.github/workflows/ci.yml` with lint, build, and test jobs. The workflow runs on PRs to main/develop branches. Local test execution verified: 6 tests passing, build successful. CI will be triggered when foundation PR is created and pushed to GitHub. This is the conventional choice for CI/CD implementation.

**CI Verification (Local):**
- All 6 unit tests passing
- Build successful with zero TypeScript errors
- Test coverage for exception filter implemented

**Consequences:**
- Positive: Automated quality checks on every PR
- Positive: Prevents broken code from merging
- Positive: Consistent testing environment
- Positive: Exception filter unit tests ensure proper error handling
- Negative: No historical CI data yet
- Negative: First CI run may reveal additional environment-specific issues

---

## ADR-020: Local Development Database

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need a local PostgreSQL database for development without requiring production Supabase credentials.

**Decision:** Provide Docker Compose configuration for local PostgreSQL development. Use PostgreSQL 15-alpine with health checks and persistent volumes. Allow fallback to locally installed PostgreSQL if Docker is unavailable. This is the conventional choice for local development environments.

**Consequences:**
- Positive: Consistent local development environment
- Positive: No dependency on production credentials for development
- Positive: Easy setup with single command
- Positive: Persistent data across container restarts
- Negative: Requires Docker installation
- Negative: Additional container resource usage

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to configure Prisma to work with Supabase PostgreSQL using both pooled and direct connections.

**Decision:** Use both DATABASE_URL (pooled connection for runtime) and DIRECT_URL (direct connection for migrations) in Prisma schema. This is the conventional choice for Supabase integration as recommended by Prisma documentation.

**Consequences:**
- Positive: Optimized connection pooling for runtime performance
- Positive: Direct connection for migration operations
- Positive: Follows Supabase best practices
- Negative: Requires two database URL environment variables

---

## ADR-022: Permission Matrix v2.1 Approval Controls

**Date:** 2026-09-21
**Status:** Accepted
**Context:** The permission matrix needs explicit capabilities for product visibility, reorder approvals, high-value approvals, threshold administration, and staffing safeguards.

**Decision:** Add five permissions to the v2.1 contract: `canViewProducts`, `canApproveReorders`, `canManageSettings`, `canApproveHighValuePurchaseOrders`, and `canCoApproveHighValuePayments`. Product visibility is granted to `PURCHASE_MANAGER` and `INVENTORY_OFFICER`; reorder approval to `PURCHASE_MANAGER`; settings management to `PURCHASE_MANAGER` for purchase-order thresholds and `ACCOUNT_MANAGER` for payment thresholds; high-value purchase-order approval to `ACCOUNT_MANAGER`; and high-value payment co-approval to `PURCHASE_MANAGER`. Enforce distinct actors and minimum staffing in the backend, with no bypass when a second eligible approver is unavailable.

**Consequences:**
- Positive: Approval responsibilities and threshold ownership are explicit and testable.
- Positive: Organizations cannot bypass separation-of-duties or minimum-staffing controls.
- Negative: Organizations may need to add eligible users before high-value transactions can proceed.

---

## ADR-021: Permission Matrix v2

**Date:** 2026-09-21
**Status:** Accepted
**Context:** The original frontend permission model used coarse quotation, invoice, and payment permissions and did not define receiving, order rejection/cancellation, reporting, catalog, or settings capabilities.

**Decision:** Adopt the 31-permission v2 matrix in `docs/permission-matrix.md`. Split quotation, invoice, and payment capabilities into separate actions; enforce organization scope for every role and supplier scope for vendors; require separation of duties for approvals and threshold-based co-approvals; and give `IT_ADMIN` a settings/users landing page rather than the business dashboard.

**Consequences:**
- Positive: Permissions express individual business actions and least privilege more precisely.
- Positive: Data scope and approval rules are explicit backend authorization requirements.
- Positive: The historical frontend matrix remains available as an unchanged appendix for migration reference.
- Negative: Backend guards, query scoping, audit logging, and frontend UX hints must be updated to match the v2 contract.

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Need to configure Prisma to work with Supabase PostgreSQL using both pooled and direct connections.

**Decision:** Use both DATABASE_URL (pooled connection for runtime) and DIRECT_URL (direct connection for migrations) in Prisma schema. This is the conventional choice for Supabase integration as recommended by Prisma documentation.

**Consequences:**
- Positive: Optimized connection pooling for runtime performance
- Positive: Direct connection for migration operations
- Positive: Follows Supabase best practices
- Negative: Requires two database URL environment variables

---

## ADR-023: Permission Matrix v2.2 Threshold Ownership

**Date:** 2026-09-21
**Status:** Accepted
**Context:** The permission matrix needs distinct ownership for purchase-order and payment approval thresholds, plus explicit payment visibility.

**Decision:** Replace `canManageSettings` with `canManagePOApprovalThreshold` for `PURCHASE_MANAGER` and `canManagePaymentApprovalThreshold` for `ACCOUNT_MANAGER`. Add `canViewPayments` for both roles. Every threshold change must be audit-logged with its old and new values.

**Consequences:**
- Positive: Threshold administration follows separation of duties and least privilege.
- Positive: Payment visibility is explicit and independently enforceable.
- Negative: Backend authorization and audit implementations must adopt the new permission names.

---

## ADR-024: Backend Permission and Audit Schema Foundation

**Date:** 2026-09-21
**Status:** Accepted
**Context:** The backend needs a typed authorization contract and persistence models for Supabase identity, organization membership, supplier-linked vendors, and append-only audit records before guards and endpoints are implemented.

**Decision:** Define the 38 permissions and recommended v2.2 role assignments in `backend/src/auth/permissions.ts`, with a unit test that parses the recommended matrix in `docs/permission-matrix.md` cell by cell. Extend Prisma with Supabase user identity, active organization membership, optional vendor supplier links, and an append-only `AuditLog`; enable PostgreSQL row-level security on every table and revoke `UPDATE` and `DELETE` on `AuditLog` in the local migration.

**Consequences:**
- Positive: Authorization code is typed and cannot silently drift from the documented matrix.
- Positive: Identity, tenant ownership, vendor scope, and audit history have explicit database relationships and indexes.
- Positive: Local migrations establish the same deny-by-default RLS posture required for Supabase without contacting Supabase.
- Negative: Vendor-link and role invariants require backend validation when user records are created or changed.

---

## ADR-025: Database Integrity Hardening

**Date:** 2026-09-21
**Status:** Accepted
**Context:** The initial backend schema foundation needed stronger database guarantees for audit immutability, Supabase-managed credentials, organization-scoped supplier links, monetary precision, and tenant-local identifiers.

**Decision:** Add a new local migration that removes `User.passwordHash`, stores purchase-order totals as `Decimal(14,2)`, enforces lowercase user emails, requires the vendor/supplier link to match the role in both directions, and makes supplier relationships composite on `(id, organizationId)`. Add tenant-scoped uniqueness for inventory SKUs and purchase-order numbers, role and audit timestamp indexes, an `ON DELETE RESTRICT` audit actor foreign key, and an append-only trigger that rejects `UPDATE`, `DELETE`, and `TRUNCATE` with `AuditLog is append-only`. Verify these guarantees with a Docker Postgres integration test; do not modify or run against Supabase.

**Consequences:**
- Positive: Cross-organization supplier links and invalid role/supplier combinations are rejected by the database.
- Positive: Audit history cannot be changed or truncated through ordinary database operations, and user credentials remain owned by Supabase Auth.
- Positive: Monetary values and tenant-local identifiers have explicit database semantics.
- Negative: Existing data with duplicate tenant-local identifiers, uppercase emails, or invalid vendor links must be remediated before applying the migration.

---

## ADR-026: Supabase JWT Authentication Guard

**Date:** 2026-09-21
**Status:** Accepted
**Context:** Backend routes need a single authentication boundary before role, permission, and tenant-scoping work is added.

**Decision:** Register a global `JwtAuthGuard` using `jose`. Verify Supabase JWTs against the project JWKS with ES256 or RS256, optionally accepting legacy HS256 when `SUPABASE_JWT_SECRET` is configured. Require the Supabase issuer, the `authenticated` audience, and a valid expiry. Resolve the authenticated identity by `sub` against the local `User` table, reject missing or inactive users, and take role and tenant fields only from that row. Store the resulting identity in both `request.user` and `nestjs-cls`. Routes opt out explicitly with `@Public()`; health and non-production Swagger documentation are public.

**Consequences:**
- Positive: All routes are denied by default and local authorization data cannot be overridden by token claims.
- Positive: Request context is ready for later authorization and organization-scoping work.
- Negative: Authenticated requests depend on JWKS availability when the JWKS cache is cold.

---

## ADR-027: JWT Verification Hardening

**Date:** 2026-09-22
**Status:** Accepted
**Context:** JWT authentication must support Supabase signing modes without accepting algorithm confusion or weak production configuration.

**Decision:** Verify only HS256 with the configured Supabase JWT secret or ES256/RS256 with Supabase JWKS, apply a five-second clock tolerance, require `SUPABASE_URL` in production, and treat database identity as authoritative for the authenticated role.

**Consequences:**
- Positive: Rejects unsigned and key-confusion tokens while tolerating small clock skew.
- Positive: Prevents production startup without the Supabase issuer configuration.
- Negative: Requires synchronized configuration and modest clock accuracy across environments.

---

## ADR-028: Global Permission Authorization

**Date:** 2026-09-22
**Status:** Accepted
**Context:** Authenticated routes need backend-enforced role permissions while preserving explicitly public and authentication-only endpoints.

**Decision:** Add a compile-time checked `@RequirePermissions()` decorator backed by the v2.2 permission names and register `PermissionsGuard` globally after `JwtAuthGuard`. Public routes bypass both guards, authentication-only routes such as `/auth/me` bypass only permission checks, and every other route requires permission metadata. The guard requires every declared permission, returns generic authorization errors, and `/auth/me` exposes the database identity plus the exact `ROLE_PERMISSIONS` array for the authenticated role.

**Consequences:**
- Positive: Permission enforcement is centralized and defaults to denial for unannotated protected routes.
- Positive: Role permissions remain defined in one typed backend map and are not sourced from JWT claims.
- Negative: Every new protected route must explicitly declare its required permissions or authentication-only intent.

## 2026-10-13 - Basic working backend: Express + SQLite + JWT (replaces NestJS foundation for now)

**Context.** The UI was complete but every module ran on in-memory mock data. The NestJS/Prisma/Supabase
foundation had auth guards and a health check only, needed Postgres + Supabase to run, and had no business endpoints.

**Decision.** Added a small, self-contained backend in `backend/` (Express, SQLite via better-sqlite3,
JWT + bcrypt email/password login) that serves every module the UI uses. The previous NestJS code is preserved
unchanged in `backend_nestjs_legacy/` (minus `node_modules`).

**Why.** Runs with `npm install && npm start` - no Docker, Postgres or Supabase project needed - so the UI
could be made fully functional end to end.

**Consequences / trade-offs.**
- This deviates from the rules in `.github/copilot-instructions.md` (NestJS, Prisma 5.22, Supabase Auth,
  upper-case role enum, org-level multi-tenancy). Those rules are *not* implemented in the new backend.
- Domain objects are stored as JSON documents keyed by the UI's numeric ids (suppliers, purchase orders, ...);
  users and audit logs are relational tables. There is no `organizationId` tenancy yet.
- Authorization is enforced server-side per route using the same role/permission matrix as the UI
  (`backend/src/permissions.js`). Vendors only see their own supplier's POs, quotations and invoices.
- Workflow rules live on the server: PO approve/reject, reorder approve/reject/convert, quotation accept/reject,
  invoice payment, inventory status calculation, budget variance.
- To return to the NestJS/Prisma/Supabase architecture, port the routes in `backend/src/routes.js` into Nest modules
  and the document collections into the Prisma schema; the REST contract the frontend uses can stay the same.

## ADR-029: Forward asynchronous Express authentication errors

**Date:** 2026-10-16
**Status:** Accepted
**Context:** Express 4 does not automatically forward rejected promises from async middleware. An invalid or expired bearer token thrown from `requireAuth` therefore escaped the HTTP error handler and could terminate the backend process.

**Decision:** Catch errors in the async authentication middleware and pass them to Express with `next(error)`, preserving the existing 401 response behavior. Cover invalid-token handling and subsequent server health with a focused regression test.

**Consequences:**
- Positive: Invalid or expired tokens return the expected 401 without crashing the server.
- Positive: Database errors in authentication also reach the centralized error handler.
- Negative: Async Express 4 middleware must explicitly forward rejected errors.
