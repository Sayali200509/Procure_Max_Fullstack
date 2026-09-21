# ProcureMax project rules

- Use NestJS for backend development.
- Keep Prisma pinned to version 5.22.0 in both `prisma` and `@prisma/client`.
- Use Supabase Auth for identity. The backend verifies identity and loads authorization data from the database.
- Authorization is enforced only in the backend. Frontend role checks are UX guidance and must never be treated as a security boundary.
- Supported roles are `PURCHASE_MANAGER`, `ACCOUNT_MANAGER`, `INVENTORY_OFFICER`, `VENDOR`, and `IT_ADMIN`.
- Never commit secrets, `node_modules`, generated `dist`/`build` output, coverage, or `.env` files. `.env.example` files are allowed.
- Run lint, build, and test before finishing any task.
- Record architectural and implementation decisions in `docs/decisions.md`.
- Do not start feature work outside the requested scope; keep changes focused and preserve existing behavior.
