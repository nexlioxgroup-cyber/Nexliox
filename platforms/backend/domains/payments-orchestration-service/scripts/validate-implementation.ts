#!/usr/bin/env ts-node

/**
 * Validation script for Payments Orchestration Service implementation
 * Checks for the presence of all required components and enforces architectural compliance
 */

import * as fs from 'fs';
import * as path from 'path';

interface ValidationResult {
  passed: boolean;
  message: string;
  details: string[];
}

class PaymentsOrchestrationValidator {
  private basePath: string;
  private results: ValidationResult[];

  constructor() {
    this.basePath = process.cwd();
    this.results = [];
  }

  validate(): boolean {
    console.log('🔍 Validating Payments Orchestration Service Implementation...\n');

    // Validate directory structure
    this.validateDirectoryStructure();

    // Validate domain layer
    this.validateDomainLayer();

    // Validate application layer
    this.validateApplicationLayer();

    // Validate infrastructure layer
    this.validateInfrastructureLayer();

    // Validate presentation layer
    this.validatePresentationLayer();

    // Validate background jobs
    this.validateBackgroundJobs();

    // Validate API specification
    this.validateApiSpecification();

    // Validate database migrations
    this.validateDatabaseMigrations();

    // Validate configuration
    this.validateConfiguration();

    // Validate testing
    this.validateTesting();

    // Validate deployment artifacts
    this.validateDeploymentArtifacts();

    // Validate observability
    this.validateObservability();

    // Validate documentation
    this.validateDocumentation();

    // Print results
    this.printResults();

    // Return overall validation status
    return this.results.every(result => result.passed);
  }

  private validateDirectoryStructure(): void {
    const requiredDirs = [
      'src',
      'src/application',
      'src/application/services',
      'src/background-jobs',
      'src/bootstrap',
      'src/domain',
      'src/domain/models',
      'src/domain/repositories',
      'src/infrastructure',
      'src/infrastructure/repositories',
      'src/presentation',
      'src/presentation/controllers',
      'api',
      'config',
      'deployments',
      'deployments/helm',
      'migrations',
      'observability',
      'observability/alerts',
      'observability/grafana',
      'observability/otel',
      'scripts',
      'tests',
      'tests/unit',
      'tests/integration',
      'tests/contract',
      'tests/e2e',
      'tests/load',
      'docs'
    ];

    const missingDirs: string[] = [];
    for (const dir of requiredDirs) {
      const fullPath = path.join(this.basePath, dir);
      if (!fs.existsSync(fullPath)) {
        missingDirs.push(dir);
      }
    }

    this.results.push({
      passed: missingDirs.length === 0,
      message: 'Directory Structure Validation',
      details: missingDirs.length === 0 
        ? ['✅ All required directories present'] 
        : [`❌ Missing directories: ${missingDirs.join(', ')}`]
    });
  }

  private validateDomainLayer(): void {
    const requiredModels = [
      'PaymentIntent.ts',
      'LedgerEntry.ts',
      'Payout.ts',
      'Refund.ts',
      'Dispute.ts',
      'DsrExportRequest.ts',
      'DsrDeletionRequest.ts',
      'DsrAnonymizationRequest.ts',
      'AuditLog.ts'
    ];

    const missingModels: string[] = [];
    for (const model of requiredModels) {
      const fullPath = path.join(this.basePath, 'src/domain/models', model);
      if (!fs.existsSync(fullPath)) {
        missingModels.push(model);
      }
    }

    this.results.push({
      passed: missingModels.length === 0,
      message: 'Domain Layer Validation',
      details: missingModels.length === 0 
        ? ['✅ All required domain models present'] 
        : [`❌ Missing models: ${missingModels.join(', ')}`]
    });
  }

  private validateApplicationLayer(): void {
    const requiredServices = [
      'PaymentService.ts',
      'LedgerService.ts',
      'PayoutService.ts',
      'RefundService.ts',
      'DisputeService.ts'
    ];

    const missingServices: string[] = [];
    for (const service of requiredServices) {
      const fullPath = path.join(this.basePath, 'src/application/services', service);
      if (!fs.existsSync(fullPath)) {
        missingServices.push(service);
      }
    }

    this.results.push({
      passed: missingServices.length === 0,
      message: 'Application Layer Validation',
      details: missingServices.length === 0 
        ? ['✅ All required application services present'] 
        : [`❌ Missing services: ${missingServices.join(', ')}`]
    });
  }

  private validateInfrastructureLayer(): void {
    const requiredRepositories = [
      'PaymentIntentRepositoryImpl.ts',
      'LedgerEntryRepositoryImpl.ts',
      'PayoutRepositoryImpl.ts',
      'RefundRepositoryImpl.ts',
      'DisputeRepositoryImpl.ts',
      'DsrExportRequestRepositoryImpl.ts',
      'DsrDeletionRequestRepositoryImpl.ts',
      'DsrAnonymizationRequestRepositoryImpl.ts',
      'AuditLogRepositoryImpl.ts'
    ];

    const missingRepositories: string[] = [];
    for (const repo of requiredRepositories) {
      const fullPath = path.join(this.basePath, 'src/infrastructure/repositories', repo);
      if (!fs.existsSync(fullPath)) {
        missingRepositories.push(repo);
      }
    }

    this.results.push({
      passed: missingRepositories.length === 0,
      message: 'Infrastructure Layer Validation',
      details: missingRepositories.length === 0 
        ? ['✅ All required repositories present'] 
        : [`❌ Missing repositories: ${missingRepositories.join(', ')}`]
    });
  }

  private validatePresentationLayer(): void {
    const requiredControllers = [
      'PaymentController.ts',
      'LedgerController.ts',
      'PayoutController.ts',
      'ComplianceController.ts'
    ];

    const missingControllers: string[] = [];
    for (const controller of requiredControllers) {
      const fullPath = path.join(this.basePath, 'src/presentation/controllers', controller);
      if (!fs.existsSync(fullPath)) {
        missingControllers.push(controller);
      }
    }

    this.results.push({
      passed: missingControllers.length === 0,
      message: 'Presentation Layer Validation',
      details: missingControllers.length === 0 
        ? ['✅ All required controllers present'] 
        : [`❌ Missing controllers: ${missingControllers.join(', ')}`]
    });
  }

  private validateBackgroundJobs(): void {
    const requiredJobs = [
      'DsrExportCleanupJob.ts',
      'AuditLogCleanupJob.ts',
      'LedgerReconciliationJob.ts'
    ];

    const missingJobs: string[] = [];
    for (const job of requiredJobs) {
      const fullPath = path.join(this.basePath, 'src/background-jobs', job);
      if (!fs.existsSync(fullPath)) {
        missingJobs.push(job);
      }
    }

    this.results.push({
      passed: missingJobs.length === 0,
      message: 'Background Jobs Validation',
      details: missingJobs.length === 0 
        ? ['✅ All required background jobs present'] 
        : [`❌ Missing jobs: ${missingJobs.join(', ')}`]
    });
  }

  private validateApiSpecification(): void {
    const openApiPath = path.join(this.basePath, 'api/openapi.yaml');
    const exists = fs.existsSync(openApiPath);

    this.results.push({
      passed: exists,
      message: 'API Specification Validation',
      details: exists 
        ? ['✅ OpenAPI specification present'] 
        : ['❌ OpenAPI specification missing']
    });
  }

  private validateDatabaseMigrations(): void {
    const migrationsDir = path.join(this.basePath, 'migrations');
    const exists = fs.existsSync(migrationsDir) && fs.readdirSync(migrationsDir).length > 0;

    this.results.push({
      passed: exists,
      message: 'Database Migrations Validation',
      details: exists 
        ? ['✅ Database migrations present'] 
        : ['❌ Database migrations missing']
    });
  }

  private validateConfiguration(): void {
    const configDir = path.join(this.basePath, 'config');
    const exists = fs.existsSync(configDir) && fs.readdirSync(configDir).length > 0;

    this.results.push({
      passed: exists,
      message: 'Configuration Validation',
      details: exists 
        ? ['✅ Configuration files present'] 
        : ['❌ Configuration files missing']
    });
  }

  private validateTesting(): void {
    const testTypes = ['unit', 'integration', 'contract', 'e2e', 'load'];
    const missingTestTypes: string[] = [];

    for (const testType of testTypes) {
      const testDir = path.join(this.basePath, 'tests', testType);
      if (!fs.existsSync(testDir) || fs.readdirSync(testDir).length === 0) {
        missingTestTypes.push(testType);
      }
    }

    this.results.push({
      passed: missingTestTypes.length === 0,
      message: 'Testing Validation',
      details: missingTestTypes.length === 0 
        ? ['✅ All test types present'] 
        : [`❌ Missing test types: ${missingTestTypes.join(', ')}`]
    });
  }

  private validateDeploymentArtifacts(): void {
    const requiredArtifacts = [
      'Dockerfile',
      'deployments/helm/payments-orchestration-service/Chart.yaml',
      '.github/workflows/ci.yml'
    ];

    const missingArtifacts: string[] = [];
    for (const artifact of requiredArtifacts) {
      const fullPath = path.join(this.basePath, artifact);
      if (!fs.existsSync(fullPath)) {
        missingArtifacts.push(artifact);
      }
    }

    this.results.push({
      passed: missingArtifacts.length === 0,
      message: 'Deployment Artifacts Validation',
      details: missingArtifacts.length === 0 
        ? ['✅ All required deployment artifacts present'] 
        : [`❌ Missing artifacts: ${missingArtifacts.join(', ')}`]
    });
  }

  private validateObservability(): void {
    const requiredConfigs = [
      'observability/alerts/payments-orchestration-alerts.yaml',
      'observability/grafana/payments-orchestration-dashboard.json',
      'observability/otel/payments-orchestration-otel-config.yaml'
    ];

    const missingConfigs: string[] = [];
    for (const config of requiredConfigs) {
      const fullPath = path.join(this.basePath, config);
      if (!fs.existsSync(fullPath)) {
        missingConfigs.push(config);
      }
    }

    this.results.push({
      passed: missingConfigs.length === 0,
      message: 'Observability Validation',
      details: missingConfigs.length === 0 
        ? ['✅ All required observability configs present'] 
        : [`❌ Missing configs: ${missingConfigs.join(', ')}`]
    });
  }

  private validateDocumentation(): void {
    const requiredDocs = [
      'README.md',
      'docs/api.md',
      'docs/database-schema.md',
      'docs/deployment.md',
      'docs/security.md',
      'docs/testing.md',
      'docs/observability.md',
      'docs/development.md',
      'docs/runbook.md',
      'docs/troubleshooting.md'
    ];

    const missingDocs: string[] = [];
    for (const doc of requiredDocs) {
      const fullPath = path.join(this.basePath, doc);
      if (!fs.existsSync(fullPath)) {
        missingDocs.push(doc);
      }
    }

    this.results.push({
      passed: missingDocs.length === 0,
      message: 'Documentation Validation',
      details: missingDocs.length === 0 
        ? ['✅ All required documentation present'] 
        : [`❌ Missing documentation: ${missingDocs.join(', ')}`]
    });
  }

  private printResults(): void {
    let passedCount = 0;
    let totalCount = this.results.length;

    for (const result of this.results) {
      const status = result.passed ? '✅ PASS' : '❌ FAIL';
      console.log(`${status} ${result.message}`);
      
      for (const detail of result.details) {
        console.log(`  ${detail}`);
      }
      
      console.log('');
      
      if (result.passed) {
        passedCount++;
      }
    }

    console.log(`\n📊 Validation Summary: ${passedCount}/${totalCount} checks passed`);
    
    if (passedCount === totalCount) {
      console.log('🎉 All validations passed! The Payments Orchestration Service is fully compliant.');
    } else {
      console.log('⚠️  Some validations failed. Please address the issues above.');
    }
  }
}

// Run validation if script is called directly
if (require.main === module) {
  const validator = new PaymentsOrchestrationValidator();
  const isValid = validator.validate();
  process.exit(isValid ? 0 : 1);
}

export default PaymentsOrchestrationValidator;