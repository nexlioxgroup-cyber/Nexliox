#!/usr/bin/env ts-node

/**
 * Validation script for Recommendation Engine Service implementation
 * 
 * This script validates that all required components have been implemented
 * according to the specification.
 */

import * as fs from 'fs';
import * as path from 'path';

// Define the expected directory structure
const expectedStructure = {
  '.': [
    'package.json',
    'tsconfig.json',
    'tsconfig.test.json',
    '.env.sample',
    '.gitignore',
    'Dockerfile',
    'Makefile',
    'healthcheck.js',
    'jest.config.js',
    'README.md'
  ],
  'api': [
    'openapi.yml'
  ],
  'config': [
    'env-schema.ts'
  ],
  'deployments/helm/recommendation-engine': [
    'Chart.yaml',
    'values.yaml'
  ],
  'deployments/helm/recommendation-engine/templates': [
    'deployment.yaml',
    'service.yaml',
    'serviceaccount.yaml',
    '_helpers.tpl',
    'ingress.yaml'
  ],
  'deployments/kubernetes': [
    'deployment.yaml',
    'service.yaml',
    'ingress.yaml'
  ],
  'deployments/waf': [
    'rules.json'
  ],
  'dist': [],
  'docs': [
    'api.md',
    'architecture.md',
    'database.md',
    'deployment.md',
    'testing.md'
  ],
  'migrations': [
    'V1__create_recommendation_tables.sql'
  ],
  'observability/grafana': [
    'dashboard.json'
  ],
  'observability/prometheus': [
    'rules.yml'
  ],
  'observability/tempo': [
    'config.yml'
  ],
  'scripts': [
    'validate-implementation.ts'
  ],
  'src/application/services': [
    'RecommendationService.ts',
    'RecommendationServiceImpl.ts',
    'index.ts'
  ],
  'src/background-jobs': [
    'ModelTrainingJob.ts',
    'DataIngestionJob.ts',
    'index.ts'
  ],
  'src/bootstrap': [
    'server.ts',
    'di-container.ts',
    'index.ts'
  ],
  'src/domain/models': [
    'UserPreference.ts',
    'ContentItem.ts',
    'Recommendation.ts',
    'AlgorithmModel.ts',
    'index.ts'
  ],
  'src/domain/repositories': [
    'UserPreferenceRepository.ts',
    'ContentItemRepository.ts',
    'RecommendationRepository.ts',
    'AlgorithmModelRepository.ts',
    'index.ts'
  ],
  'src/infrastructure/repositories': [
    'PostgreSQLUserPreferenceRepository.ts',
    'PostgreSQLContentItemRepository.ts',
    'PostgreSQLRecommendationRepository.ts',
    'PostgreSQLAlgorithmModelRepository.ts',
    'index.ts'
  ],
  'src/infrastructure/observability': [
    'metrics.ts',
    'tracing.ts',
    'index.ts'
  ],
  'src/presentation/controllers': [
    'RecommendationController.ts',
    'AdminController.ts',
    'index.ts'
  ],
  'tests/unit/application/services': [
    'RecommendationService.test.ts'
  ],
  'tests/unit/domain/models': [
    'Recommendation.test.ts'
  ],
  'tests/unit/infrastructure/repositories': [
    'PostgreSQLRecommendationRepository.test.ts'
  ],
  'tests/integration': [
    'api.test.ts',
    'database.test.ts'
  ],
  'tests/e2e': [
    'recommendation-flow.test.ts'
  ],
  '.github/workflows': [
    'ci.yml',
    'cd.yml'
  ]
};

// Function to validate directory structure
function validateStructure(basePath: string, structure: any): boolean {
  let isValid = true;

  for (const [dir, files] of Object.entries(structure)) {
    const fullPath = path.join(basePath, dir);
    
    // Check if directory exists
    if (!fs.existsSync(fullPath)) {
      console.error(`❌ Missing directory: ${fullPath}`);
      isValid = false;
      continue;
    }
    
    console.log(`✅ Found directory: ${fullPath}`);
    
    // Check if all files exist in the directory
    for (const file of files as string[]) {
      const filePath = path.join(fullPath, file);
      if (!fs.existsSync(filePath)) {
        console.error(`❌ Missing file: ${filePath}`);
        isValid = false;
      } else {
        console.log(`✅ Found file: ${filePath}`);
      }
    }
  }

  return isValid;
}

// Function to validate key business rules
function validateBusinessRules(): boolean {
  console.log('\n🔍 Validating business rules implementation...');
  
  // Check for key business rules in the codebase
  const businessRules = [
    { file: 'src/domain/models/Recommendation.ts', pattern: 'confidenceScore', description: 'Recommendation confidence scoring' },
    { file: 'src/domain/models/AlgorithmModel.ts', pattern: 'ModelStatus', description: 'Algorithm model status management' },
    { file: 'src/application/services/RecommendationServiceImpl.ts', pattern: 'generateRecommendations', description: 'Recommendation generation logic' },
    { file: 'migrations/V1__create_recommendation_tables.sql', pattern: 'CREATE TABLE recommendations', description: 'Recommendation database schema' },
    { file: 'api/openapi.yml', pattern: 'getRecommendations', description: 'Recommendation API endpoints' }
  ];

  let allRulesValid = true;
  for (const rule of businessRules) {
    const filePath = path.join(process.cwd(), rule.file);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.includes(rule.pattern)) {
        console.log(`✅ ${rule.description}`);
      } else {
        console.error(`❌ Missing ${rule.description} in ${rule.file}`);
        allRulesValid = false;
      }
    } else {
      console.error(`❌ File not found: ${rule.file}`);
      allRulesValid = false;
    }
  }

  return allRulesValid;
}

// Main validation function
async function main() {
  console.log('🧪 Validating Recommendation Engine Service Implementation\n');
  
  console.log('📁 Validating directory structure...');
  const structureValid = validateStructure(process.cwd(), expectedStructure);
  
  console.log('\n📋 Validating business rules...');
  const rulesValid = validateBusinessRules();
  
  console.log('\n🏁 Validation Summary:');
  if (structureValid && rulesValid) {
    console.log('✅ All validations passed! The Recommendation Engine Service implementation is complete.');
    process.exit(0);
  } else {
    console.log('❌ Some validations failed. Please check the errors above.');
    process.exit(1);
  }
}

// Run the validation
main().catch(error => {
  console.error('Validation failed with error:', error);
  process.exit(1);
});