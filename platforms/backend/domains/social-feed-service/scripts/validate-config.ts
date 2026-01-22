#!/usr/bin/env node

/**
 * Script to validate Social Feed service configuration
 */

import { config } from 'dotenv';
import { join } from 'path';

// Load environment variables
config({ path: join(__dirname, '../.env') });

console.log('Validating Social Feed Service Configuration...');
console.log('==============================================');

// Check required environment variables
const requiredEnvVars = [
  'PORT',
  'HOST',
  'DATABASE_URL',
  'KAFKA_BROKERS'
];

let isValid = true;

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    console.error(`❌ Missing required environment variable: ${envVar}`);
    isValid = false;
  } else {
    console.log(`✅ ${envVar}: ${process.env[envVar]}`);
  }
}

console.log('==============================================');

if (isValid) {
  console.log('✅ All required configuration variables are present');
  process.exit(0);
} else {
  console.error('❌ Missing required configuration variables');
  process.exit(1);
}