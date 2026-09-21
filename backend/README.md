# ProcureMax Backend

NestJS backend for ProcureMax industrial purchase management SaaS.

## Prerequisites

- Node.js 20+
- PostgreSQL 15+ (or Docker)
- npm

## Installation

```bash
npm install
```

## Database Setup

### Option 1: Docker Compose (Recommended for Local Development)

1. Start PostgreSQL using Docker Compose:
```bash
docker-compose up -d
```

2. Verify the database is running:
```bash
docker-compose ps
```

### Option 2: Local PostgreSQL Installation

If you have PostgreSQL installed locally, update your `.env` file with your connection details:
```env
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/procuremax_dev
DIRECT_URL=postgresql://your_user:your_password@localhost:5432/procuremax_dev
```

## Prisma Migration Workflow

This project uses Prisma for database management with a structured migration workflow:

### Local Development (`prisma migrate dev`)

When making schema changes in `prisma/schema.prisma`:

1. Create and apply a new migration locally:
```bash
npx prisma migrate dev --name your_migration_name
```

This command:
- Creates a new migration file in `prisma/migrations/`
- Applies the migration to your local database
- Regenerates the Prisma Client

2. Commit the migration files to the repository (they are version-controlled):
```bash
git add prisma/migrations/
git commit -m "Add migration: your_migration_name"
```

### Production/Staging Deployment (`prisma migrate deploy`)

When deploying to staging or production:

1. Ensure the `DATABASE_URL` and `DIRECT_URL` environment variables are set correctly for the target environment
2. Apply all pending migrations (does not create new migrations):
```bash
npx prisma migrate deploy
```

This command:
- Reads all migration files from `prisma/migrations/`
- Applies only migrations that haven't been applied yet
- Is safe to run multiple times (idempotent)
- Used in CI/CD pipelines and deployment scripts

### Supabase Configuration

For Supabase deployment, ensure your `.env` has:

```env
DATABASE_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
DIRECT_URL=postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
```

Use the pooled connection string for `DATABASE_URL` and direct connection for `DIRECT_URL`.

## Running the Application

```bash
# Development mode with hot reload
npm run start:dev

# Production build
npm run build
npm run start:prod
```

The application will start on `http://localhost:8080/api`

## API Documentation

Swagger documentation is available in development mode at:
`http://localhost:8080/api/docs`

Swagger is disabled in production for security reasons.

## Environment Variables

See `.env.example` for required environment variables:

- `DATABASE_URL`: PostgreSQL connection URL (pooled)
- `DIRECT_URL`: PostgreSQL connection URL (direct for migrations)
- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_ANON_KEY`: Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service role key
- `JWT_SECRET`: JWT secret key (minimum 32 characters)
- `PORT`: Server port (default: 8080)
- `NODE_ENV`: Environment (development/production/test)
- `CORS_ORIGINS`: Comma-separated list of allowed CORS origins

## Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## Code Quality

```bash
# Linting
npm run lint

# Auto-fix linting issues
npm run lint -- --fix
```

## Health Check

The application provides a health check endpoint:
```bash
curl http://localhost:8080/api/health
```

Returns:
- `200` with `status: "ok"` when database is connected
- `503` with `status: "unhealthy"` when database is unavailable

## Security Features

- **Environment Validation**: Fails boot if required environment variables are missing in production
- **Production Fail-Fast**: Application fails to start in production if database is unreachable
- **Security Headers**: Helmet middleware for security headers
- **CORS**: Configured with explicit allowlist
- **Logging**: Pino logger with sensitive header redaction
- **Exception Handling**: Global exception filter with production-safe error messages

## CI/CD

GitHub Actions workflow runs on pull requests to main/develop branches:
- Linting
- Building
- Testing

See `.github/workflows/ci.yml` for details.

## Architecture Decisions

See `../docs/decisions.md` for detailed architectural decision records (ADRs).

## License

UNLICENSED