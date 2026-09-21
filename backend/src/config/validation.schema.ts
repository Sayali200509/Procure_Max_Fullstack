export const envValidationSchema = {
  DATABASE_URL: {
    type: 'string',
    required: false,
    description: 'PostgreSQL database connection URL (pooled)',
  },
  DIRECT_URL: {
    type: 'string',
    required: false,
    description: 'PostgreSQL database connection URL (direct for migrations)',
  },
  SUPABASE_URL: {
    type: 'string',
    required: false,
    description: 'Supabase project URL',
  },
  SUPABASE_JWT_SECRET: {
    type: 'string',
    required: false,
    description: 'Legacy Supabase HS256 JWT secret',
  },
  SUPABASE_ANON_KEY: {
    type: 'string',
    required: false,
    description: 'Supabase anonymous key',
  },
  SUPABASE_SERVICE_ROLE_KEY: {
    type: 'string',
    required: false,
    description: 'Supabase service role key',
  },
  JWT_SECRET: {
    type: 'string',
    required: false,
    minLength: 32,
    description: 'JWT secret key (minimum 32 characters)',
  },
  JWT_EXPIRES_IN: {
    type: 'string',
    required: false,
    default: '15m',
    description: 'JWT token expiration time',
  },
  JWT_REFRESH_EXPIRES_IN: {
    type: 'string',
    required: false,
    default: '7d',
    description: 'JWT refresh token expiration time',
  },
  BCRYPT_ROUNDS: {
    type: 'number',
    required: false,
    default: 12,
    description: 'BCrypt hashing rounds',
  },
  PORT: {
    type: 'number',
    required: false,
    default: 8080,
    description: 'Server port',
  },
  NODE_ENV: {
    type: 'string',
    required: false,
    default: 'development',
    enum: ['development', 'production', 'test'],
    description: 'Node environment',
  },
  CORS_ORIGINS: {
    type: 'string',
    required: false,
    default: 'http://localhost:3000',
    description: 'CORS allowed origins (comma-separated)',
  },
};

// Variables that are required in production
export const productionRequiredVars = [
  'DATABASE_URL',
  'DIRECT_URL',
  'SUPABASE_URL',
  'SUPABASE_ANON_KEY',
  'SUPABASE_SERVICE_ROLE_KEY',
  'JWT_SECRET',
];
