#!/usr/bin/env ts-node

/**
 * Implementation validation script for Story & Status Service
 * Checks for the presence of all required components and enforces architectural compliance
 */

import * as fs from 'fs';
import * as path from 'path';

interface ValidationRule {
  path: string;
  required: boolean;
  description: string;
}

const validationRules: ValidationRule[] = [
  // Directory structure
  { path: 'src/application', required: true, description: 'Application layer directory' },
  { path: 'src/application/services', required: true, description: 'Application services directory' },
  { path: 'src/domain', required: true, description: 'Domain layer directory' },
  { path: 'src/domain/models', required: true, description: 'Domain models directory' },
  { path: 'src/domain/repositories', required: true, description: 'Domain repositories directory' },
  { path: 'src/infrastructure', required: true, description: 'Infrastructure layer directory' },
  { path: 'src/infrastructure/repositories', required: true, description: 'Infrastructure repositories directory' },
  { path: 'src/presentation', required: true, description: 'Presentation layer directory' },
  { path: 'src/presentation/controllers', required: true, description: 'Presentation controllers directory' },
  
  // Configuration
  { path: 'config', required: true, description: 'Configuration directory' },
  { path: 'config/app-config.ts', required: true, description: 'Application configuration file' },
  
  // Scripts
  { path: 'scripts', required: true, description: 'Scripts directory' },
  { path: 'scripts/migrate.js', required: true, description: 'Database migration script' },
  { path: 'scripts/validate-config.js', required: true, description: 'Configuration validation script' },
  { path: 'scripts/healthcheck.sh', required: true, description: 'Health check script' },
  { path: 'scripts/smoke.sh', required: true, description: 'Smoke test script' },
  
  // Documentation
  { path: 'README.md', required: true, description: 'README documentation' },
  { path: 'SECURITY.md', required: true, description: 'Security documentation' },
  { path: 'VALIDATION_CHECKLIST.md', required: true, description: 'Validation checklist' },
  { path: 'docs', required: true, description: 'Documentation directory' },
  
  // Deployment
  { path: 'Dockerfile', required: true, description: 'Docker configuration' },
  { path: 'deployments', required: true, description: 'Deployment configurations directory' },
  { path: 'deployments/helm', required: true, description: 'Helm charts directory' },
  
  // Testing
  { path: 'tests', required: true, description: 'Tests directory' },
  { path: 'tests/unit', required: true, description: 'Unit tests directory' },
  { path: 'tests/integration', required: true, description: 'Integration tests directory' },
  
  // Observability
  { path: 'observability', required: true, description: 'Observability configurations directory' },
  
  // CI/CD
  { path: '.github', required: true, description: 'GitHub configurations directory' },
  { path: '.github/workflows', required: true, description: 'GitHub Actions workflows directory' },
];

function validateImplementation(): void {
  const basePath = path.resolve(__dirname, '..');
  const errors: string[] = [];
  const warnings: string[] = [];
  
  console.log('Validating Story & Status Service implementation...\n');
  
  // Check each validation rule
  for (const rule of validationRules) {
    const fullPath = path.join(basePath, rule.path);
    const exists = fs.existsSync(fullPath);
    
    if (rule.required && !exists) {
      errors.push(`❌ Missing required ${rule.description}: ${rule.path}`);
    } else if (!rule.required && !exists) {
      warnings.push(`⚠️  Optional ${rule.description} not found: ${rule.path}`);
    } else if (exists) {
      console.log(`✅ Found ${rule.description}: ${rule.path}`);
    }
  }
  
  // Summary
  console.log('\n' + '='.repeat(50));
  console.log('VALIDATION SUMMARY');
  console.log('='.repeat(50));
  
  if (warnings.length > 0) {
    console.log('\nWarnings:');
    warnings.forEach(warning => console.log(warning));
  }
  
  if (errors.length > 0) {
    console.log('\nErrors:');
    errors.forEach(error => console.log(error));
    console.log(`\n❌ Validation failed with ${errors.length} errors and ${warnings.length} warnings.`);
    process.exit(1);
  } else {
    console.log('\n✅ Validation passed with no errors and ' + warnings.length + ' warnings.');
    process.exit(0);
  }
}

// Run validation
validateImplementation();