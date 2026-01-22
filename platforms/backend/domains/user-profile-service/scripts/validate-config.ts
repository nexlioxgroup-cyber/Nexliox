#!/usr/bin/env node

/**
 * Configuration validation script
 * Validates that all required environment variables are set
 */

const requiredEnvVars = [
  'NEXLIOX_USER_PROFILE_PORT',
  'NEXLIOX_USER_PROFILE_HOST',
  'NEXLIOX_USER_PROFILE_JWT_SECRET',
  'NEXLIOX_DB_HOST',
  'NEXLIOX_DB_PORT',
  'NEXLIOX_DB_NAME',
  'NEXLIOX_DB_USER',
  'NEXLIOX_DB_PASSWORD_REF'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:');
  missingEnvVars.forEach(envVar => console.error(`  - ${envVar}`));
  process.exit(1);
}

console.log('All required environment variables are set');
process.exit(0);