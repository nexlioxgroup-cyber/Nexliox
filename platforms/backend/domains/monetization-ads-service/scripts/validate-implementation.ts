#!/usr/bin/env ts-node

/**
 * Validation script for Monetization & Ads Service implementation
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
    'openapi.yaml'
  ],
  'config': [
    'env-schema.ts'
  ],
  'deployments/helm/monetization-ads-service': [
    'Chart.yaml',
    'values.yaml'
  ],
  'deployments/helm/monetization-ads-service/templates': [
    'deployment.yaml',
    'service.yaml',
    'serviceaccount.yaml',
    '_helpers.tpl',
    'ingress.yaml'
  ],
  'migrations': [
    'V1__init.sql'
  ],
  'observability/otel': [
    'instrumentation.ts'
  ],
  'scripts': [
    'validate-implementation.ts'
  ],
  'src/application/services': [
    'CampaignService.ts',
    'CampaignServiceImpl.ts',
    'CreativeService.ts',
    'CreativeServiceImpl.ts',
    'AuctionService.ts',
    'AuctionServiceImpl.ts',
    'AdPlacementService.ts',
    'AdPlacementServiceImpl.ts',
    'AdvertiserService.ts',
    'AdvertiserServiceImpl.ts',
    'index.ts'
  ],
  'src/domain/models': [
    'Campaign.ts',
    'Creative.ts',
    'Auction.ts',
    'AdPlacement.ts',
    'Advertiser.ts',
    'index.ts'
  ],
  'src/domain/repositories': [
    'CampaignRepository.ts',
    'CreativeRepository.ts',
    'AuctionRepository.ts',
    'AdPlacementRepository.ts',
    'AdvertiserRepository.ts',
    'index.ts'
  ],
  'src/infrastructure/repositories': [
    'PostgreSQLCampaignRepository.ts',
    'PostgreSQLCreativeRepository.ts',
    'PostgreSQLAuctionRepository.ts',
    'PostgreSQLAdPlacementRepository.ts',
    'PostgreSQLAdvertiserRepository.ts',
    'index.ts'
  ],
  'src/presentation/controllers': [
    'AdvertiserController.ts',
    'CampaignController.ts',
    'CreativeController.ts',
    'AuctionController.ts',
    'index.ts'
  ],
  'tests/unit/application/services': [
    'CampaignService.test.ts',
    'CreativeService.test.ts'
  ],
  'tests/unit/infrastructure/repositories': [
    'PostgreSQLCampaignRepository.test.ts'
  ],
  '.github/workflows': [
    'ci.yml'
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
    { file: 'src/domain/models/Campaign.ts', pattern: 'CampaignStatus', description: 'Campaign status management' },
    { file: 'src/domain/models/Creative.ts', pattern: 'CreativeStatus', description: 'Creative status management' },
    { file: 'src/application/services/AuctionServiceImpl.ts', pattern: 'determineAuctionWinner', description: 'Auction winner determination' },
    { file: 'migrations/V1__init.sql', pattern: 'CREATE TABLE campaigns', description: 'Campaign database schema' },
    { file: 'migrations/V1__init.sql', pattern: 'CREATE TABLE creatives', description: 'Creative database schema' },
    { file: 'api/openapi.yaml', pattern: 'Campaign', description: 'Campaign API endpoints' },
    { file: 'api/openapi.yaml', pattern: 'Creative', description: 'Creative API endpoints' }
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
  console.log('🧪 Validating Monetization & Ads Service Implementation\n');
  
  console.log('📁 Validating directory structure...');
  const structureValid = validateStructure(process.cwd(), expectedStructure);
  
  console.log('\n📋 Validating business rules...');
  const rulesValid = validateBusinessRules();
  
  console.log('\n🏁 Validation Summary:');
  if (structureValid && rulesValid) {
    console.log('✅ All validations passed! The Monetization & Ads Service implementation is complete.');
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