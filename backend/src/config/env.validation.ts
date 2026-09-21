import { Logger } from '@nestjs/common';
import {
  envValidationSchema,
  productionRequiredVars,
} from './validation.schema';

export function validateEnvironment() {
  const logger = new Logger('EnvironmentValidation');
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check production-required variables
  if (process.env.NODE_ENV === 'production') {
    for (const key of productionRequiredVars) {
      const value = process.env[key];
      if (!value || value.trim() === '') {
        errors.push(`Missing required production variable: ${key}`);
      }
    }
  }

  for (const [key, schema] of Object.entries(envValidationSchema)) {
    const value = process.env[key];

    // Skip validation if value is not provided (optional vars)
    if (!value || value.trim() === '') {
      continue;
    }

    // Type validation
    if (schema.type === 'number') {
      const numValue = Number(value);
      if (isNaN(numValue)) {
        errors.push(`Invalid ${key}: must be a number, got "${value}"`);
      }
    }

    // String length validation
    if (
      schema.type === 'string' &&
      'minLength' in schema &&
      schema.minLength &&
      value &&
      value.length < schema.minLength
    ) {
      errors.push(
        `Invalid ${key}: must be at least ${schema.minLength} characters, got ${value.length}`,
      );
    }

    // Enum validation
    if (
      'enum' in schema &&
      schema.enum &&
      value &&
      !schema.enum.includes(value)
    ) {
      errors.push(
        `Invalid ${key}: must be one of ${schema.enum.join(', ')}, got "${value}"`,
      );
    }
  }

  if (errors.length > 0) {
    logger.error('Environment validation failed:');
    errors.forEach((error) => logger.error(`  - ${error}`));
    throw new Error(
      'Environment validation failed. Please check your .env file.',
    );
  }

  if (warnings.length > 0) {
    logger.warn('Environment validation warnings:');
    warnings.forEach((warning) => logger.warn(`  - ${warning}`));
  }

  logger.log('Environment validation passed');
}
