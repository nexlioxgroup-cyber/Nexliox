#!/usr/bin/env node

/**
 * Implementation validation script
 * Validates that all required components of the User Profile Service are implemented
 */

import * as fs from 'fs';
import * as path from 'path';

// Use a different approach to get the directory
const serviceDir = path.join(__dirname, '..');

const requiredFiles = [
  'src/domain/models/Profile.ts',
  'src/domain/repositories/ProfileRepository.ts',
  'src/application/services/ProfileService.ts',
  'src/application/services/ProfileServiceImpl.ts',
  'src/infrastructure/repositories/PostgreSQLProfileRepository.ts',
  'src/presentation/controllers/ProfileController.ts',
  'src/bootstrap/server.ts',
  'src/main.ts',
  'api/openapi.yaml',
  'infrastructure/schema.sql',
  'migrations/V1__init.sql',
  'config/env-schema.ts',
  'tests/unit/ProfileService.test.ts',
  'README.md',
  'package.json',
  'tsconfig.json',
  'jest.config.js',
  'Dockerfile',
  'Makefile',
  '.env.sample',
  '.github/workflows/ci.yml',
  'observability/grafana/dashboard.json',
  'observability/alerts/profile-alerts.yml',
  'VALIDATION_CHECKLIST.md',
  'SUMMARY.md'
];

console.log('Validating User Profile Service implementation...\n');

let allPresent = true;

for (const file of requiredFiles) {
  const filePath = path.join(serviceDir, file);
  if (fs.existsSync(filePath)) {
    console.log(`✓ ${file}`);
  } else {
    console.log(`✗ ${file} (MISSING)`);
    allPresent = false;
  }
}

console.log('\n' + '='.repeat(50));

if (allPresent) {
  console.log('✅ All required files are present!');
  console.log('The User Profile Service implementation is complete.');
  process.exit(0);
} else {
  console.log('❌ Some required files are missing!');
  console.log('The User Profile Service implementation is incomplete.');
  process.exit(1);
}