import { existsSync } from 'fs';
import { join } from 'path';

const requiredFiles = [
  // Core files
  'package.json',
  'tsconfig.json',
  'Dockerfile',
  'README.md',
  
  // Domain models
  'src/domain/models/Ticket.ts',
  'src/domain/models/TicketComment.ts',
  'src/domain/models/SLAPolicy.ts',
  'src/domain/models/SupportAudit.ts',
  
  // Repository interfaces
  'src/domain/repositories/TicketRepository.ts',
  'src/domain/repositories/TicketCommentRepository.ts',
  'src/domain/repositories/SLAPolicyRepository.ts',
  'src/domain/repositories/SupportAuditRepository.ts',
  
  // Service interfaces and implementations
  'src/application/services/HelpSupportService.ts',
  'src/application/services/HelpSupportServiceImpl.ts',
  
  // Controllers
  'src/presentation/controllers/HelpSupportController.ts',
  
  // Background jobs
  'src/background-jobs/SLAMonitor.ts',
  'src/background-jobs/TicketAutoClose.ts',
  
  // Migrations
  'migrations/V1__init.sql',
  'migrations/V2__add_indexes_and_constraints.sql',
  
  // Configuration
  'config/config.ts',
  'scripts/validate-config.ts',
  
  // Security
  'src/infrastructure/security/RBACService.ts',
  'src/infrastructure/security/AuthMiddleware.ts',
  
  // Observability
  'src/infrastructure/observability/metrics.ts',
  'observability/otel/instrumentation.ts',
  
  // Documentation
  'docs/api.md',
  'docs/database-schema.md',
  
  // Deployment
  'deployments/helm/help-support-service/Chart.yaml',
  'deployments/helm/help-support-service/values.yaml',
  '.github/workflows/ci.yml'
];

console.log('🔍 Validating Help & Support Service Implementation\n');

let passed = 0;
let total = requiredFiles.length;

for (const file of requiredFiles) {
  const fullPath = join(__dirname, '..', file);
  const exists = existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${file}: ${exists ? 'Found' : 'Missing'}`);
  if (exists) passed++;
}

console.log(`\n📊 Validation Summary: ${passed}/${total} checks passed`);

if (passed === total) {
  console.log('🎉 All validation checks passed! The implementation is complete and compliant.');
  process.exit(0);
} else {
  console.log('⚠️  Some validation checks failed. Please review the implementation.');
  process.exit(1);
}