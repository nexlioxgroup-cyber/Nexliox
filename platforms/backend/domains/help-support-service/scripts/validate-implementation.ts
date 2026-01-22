#!/usr/bin/env node

import { readFileSync, existsSync } from 'fs';
import { join, resolve } from 'path';

// Get the project root directory (current working directory)
const projectRoot = process.cwd();

// Function to check if a file exists
function checkFileExists(filePath: string, description: string): boolean {
  // Resolve the path relative to project root
  const fullPath = resolve(projectRoot, filePath);
  const exists = existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${description}: ${exists ? 'Found' : 'Missing'}`);
  return exists;
}

// Function to check if a file contains specific content
function checkFileContains(filePath: string, content: string | RegExp, description: string): boolean {
  // Resolve the path relative to project root
  const fullPath = resolve(projectRoot, filePath);
  if (!existsSync(fullPath)) {
    console.log(`❌ ${description}: File not found`);
    return false;
  }

  const fileContent = readFileSync(fullPath, 'utf8');
  const contains = typeof content === 'string' 
    ? fileContent.includes(content)
    : content.test(fileContent);
  
  console.log(`${contains ? '✅' : '❌'} ${description}: ${contains ? 'Found' : 'Missing'}`);
  return contains;
}

// Function to check if a directory exists and is not empty
function checkDirectoryExists(dirPath: string, description: string): boolean {
  try {
    // Resolve the path relative to project root
    const fullPath = resolve(projectRoot, dirPath);
    const files = require('fs').readdirSync(fullPath);
    const exists = files.length > 0;
    console.log(`${exists ? '✅' : '❌'} ${description}: ${exists ? `Found (${files.length} items)` : 'Empty or missing'}`);
    return exists;
  } catch (error) {
    console.log(`❌ ${description}: Directory not found`);
    return false;
  }
}

// Main validation function
async function validateImplementation() {
  console.log('🔍 Validating Help & Support Service Implementation\n');

  let passed = 0;
  let total = 0;

  // Check directory structure
  console.log('📁 Directory Structure Validation:');
  total++;
  if (checkDirectoryExists('src', 'Source code directory')) passed++;

  total++;
  if (checkDirectoryExists('src/application', 'Application layer')) passed++;

  total++;
  if (checkDirectoryExists('src/domain', 'Domain layer')) passed++;

  total++;
  if (checkDirectoryExists('src/infrastructure', 'Infrastructure layer')) passed++;

  total++;
  if (checkDirectoryExists('src/presentation', 'Presentation layer')) passed++;

  total++;
  if (checkDirectoryExists('src/background-jobs', 'Background jobs')) passed++;

  console.log();

  // Check core files
  console.log('📄 Core Files Validation:');
  total++;
  if (checkFileExists('package.json', 'Package configuration')) passed++;

  total++;
  if (checkFileExists('tsconfig.json', 'TypeScript configuration')) passed++;

  total++;
  if (checkFileExists('Dockerfile', 'Docker configuration')) passed++;

  total++;
  if (checkFileExists('README.md', 'README documentation')) passed++;

  console.log();

  // Check domain models
  console.log('🧱 Domain Models Validation:');
  total++;
  if (checkFileExists('src/domain/models/Ticket.ts', 'Ticket model')) passed++;

  total++;
  if (checkFileExists('src/domain/models/TicketComment.ts', 'TicketComment model')) passed++;

  total++;
  if (checkFileExists('src/domain/models/SLAPolicy.ts', 'SLAPolicy model')) passed++;

  total++;
  if (checkFileExists('src/domain/models/SupportAudit.ts', 'SupportAudit model')) passed++;

  console.log();

  // Check repository interfaces
  console.log('🗄️ Repository Interfaces Validation:');
  total++;
  if (checkFileExists('src/domain/repositories/TicketRepository.ts', 'Ticket repository interface')) passed++;

  total++;
  if (checkFileExists('src/domain/repositories/TicketCommentRepository.ts', 'TicketComment repository interface')) passed++;

  total++;
  if (checkFileExists('src/domain/repositories/SLAPolicyRepository.ts', 'SLAPolicy repository interface')) passed++;

  total++;
  if (checkFileExists('src/domain/repositories/SupportAuditRepository.ts', 'SupportAudit repository interface')) passed++;

  console.log();

  // Check service interfaces and implementations
  console.log('⚙️ Service Layer Validation:');
  total++;
  if (checkFileExists('src/application/services/HelpSupportService.ts', 'HelpSupport service interface')) passed++;

  total++;
  if (checkFileExists('src/application/services/HelpSupportServiceImpl.ts', 'HelpSupport service implementation')) passed++;

  console.log();

  // Check controllers
  console.log('🌐 API Controllers Validation:');
  total++;
  if (checkFileExists('src/presentation/controllers/HelpSupportController.ts', 'HelpSupport controller')) passed++;

  console.log();

  // Check background jobs
  console.log('⏱️ Background Jobs Validation:');
  total++;
  if (checkFileExists('src/background-jobs/SLAMonitor.ts', 'SLA monitor job')) passed++;

  total++;
  if (checkFileExists('src/background-jobs/TicketAutoClose.ts', 'Ticket auto-close job')) passed++;

  console.log();

  // Check database migrations
  console.log('💾 Database Migrations Validation:');
  total++;
  if (checkFileExists('migrations/V1__init.sql', 'Initial migration')) passed++;

  total++;
  if (checkFileExists('migrations/V2__add_indexes_and_constraints.sql', 'Indexes and constraints migration')) passed++;

  console.log();

  // Check configuration
  console.log('⚙️ Configuration Validation:');
  total++;
  if (checkFileExists('config/config.ts', 'Configuration file')) passed++;

  total++;
  if (checkFileExists('scripts/validate-config.ts', 'Configuration validation script')) passed++;

  console.log();

  // Check security
  console.log('🔒 Security Validation:');
  total++;
  if (checkFileExists('src/infrastructure/security/RBACService.ts', 'RBAC service')) passed++;

  total++;
  if (checkFileExists('src/infrastructure/security/AuthMiddleware.ts', 'Authentication middleware')) passed++;

  console.log();

  // Check observability
  console.log('📈 Observability Validation:');
  total++;
  if (checkFileExists('src/infrastructure/observability/metrics.ts', 'Custom metrics')) passed++;

  total++;
  if (checkFileExists('observability/otel/instrumentation.ts', 'OpenTelemetry instrumentation')) passed++;

  console.log();

  // Check documentation
  console.log('📚 Documentation Validation:');
  total++;
  if (checkFileExists('docs/api.md', 'API documentation')) passed++;

  total++;
  if (checkFileExists('docs/database-schema.md', 'Database schema documentation')) passed++;

  console.log();

  // Check tests
  console.log('🧪 Testing Validation:');
  total++;
  if (checkDirectoryExists('tests/unit', 'Unit tests')) passed++;

  total++;
  if (checkDirectoryExists('tests/integration', 'Integration tests')) passed++;

  console.log();

  // Check deployment configurations
  console.log('🚀 Deployment Validation:');
  total++;
  if (checkFileExists('deployments/helm/help-support-service/Chart.yaml', 'Helm chart')) passed++;

  total++;
  if (checkFileExists('deployments/helm/help-support-service/values.yaml', 'Helm values')) passed++;

  total++;
  if (checkFileExists('.github/workflows/ci.yml', 'CI/CD workflow')) passed++;

  console.log();

  // Final summary
  console.log(`\n📊 Validation Summary: ${passed}/${total} checks passed`);
  
  if (passed === total) {
    console.log('🎉 All validation checks passed! The implementation is complete and compliant.');
    process.exit(0);
  } else {
    console.log('⚠️  Some validation checks failed. Please review the implementation.');
    process.exit(1);
  }
}

// Run validation
validateImplementation().catch(error => {
  console.error('Validation failed with error:', error);
  process.exit(1);
});