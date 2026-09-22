import { validateEnvironment } from './env.validation';
import { productionRequiredVars } from './validation.schema';

describe('validateEnvironment', () => {
  const originalEnv = process.env;

  afterEach(() => {
    process.env = originalEnv;
  });

  it('requires SUPABASE_URL in production', () => {
    process.env = {
      NODE_ENV: 'production',
      ...Object.fromEntries(
        productionRequiredVars
          .filter((key) => key !== 'SUPABASE_URL')
          .map((key) => [
            key,
            key === 'JWT_SECRET'
              ? 'configured-jwt-secret-32-characters'
              : 'configured',
          ]),
      ),
    };

    expect(() => validateEnvironment()).toThrow(
      'Environment validation failed',
    );
  });
});
