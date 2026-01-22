#!/usr/bin/env node

import { config as loadEnv } from 'dotenv';
import { config } from '../config/config';

// Load environment variables
loadEnv();

// Required environment variables
const requiredEnvVars = [
  'PORT',
  'DB_HOST',
  'DB_PORT',
  'DB_NAME',
  'DB_USER',
  'DB_PASSWORD',
  'JWT_SECRET'
];

// Validate required environment variables
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:');
  missingEnvVars.forEach(envVar => console.error(`  - ${envVar}`));
  process.exit(1);
}

// Validate configuration values
const errors: string[] = [];

// Validate port
if (config.port < 1 || config.port > 65535) {
  errors.push('Port must be between 1 and 65535');
}

// Validate database configuration
if (!config.db.host) {
  errors.push('Database host is required');
}

if (config.db.port < 1 || config.db.port > 65535) {
  errors.push('Database port must be between 1 and 65535');
}

if (!config.db.database) {
  errors.push('Database name is required');
}

if (!config.db.user) {
  errors.push('Database user is required');
}

// Validate JWT configuration
if (!config.jwtSecret) {
  errors.push('JWT secret is required');
}

// Validate rate limiting configuration
if (config.rateLimit.maxRequests < 1) {
  errors.push('Rate limit max requests must be at least 1');
}

// Validate SLA configuration
if (config.sla.autoCloseDays < 1) {
  errors.push('SLA auto close days must be at least 1');
}

if (config.sla.slaCheckInterval < 1) {
  errors.push('SLA check interval must be at least 1 minute');
}

// Report validation errors
if (errors.length > 0) {
  console.error('❌ Configuration validation errors:');
  errors.forEach(error => console.error(`  - ${error}`));
  process.exit(1);
}

console.log('✅ Configuration validation passed');
process.exit(0);