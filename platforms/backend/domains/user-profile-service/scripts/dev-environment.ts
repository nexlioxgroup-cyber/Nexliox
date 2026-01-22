#!/usr/bin/env node

import { DeveloperExperienceOrchestrator } from '../src/infrastructure/developer/DeveloperExperienceOrchestrator';
import * as fs from 'fs';
import * as path from 'path';

// Default configuration
const DEFAULT_CONFIG = {
  environment: "local",
  services: {
    userProfile: {
      port: 3001,
      grpcPort: 50051,
      host: "localhost"
    }
  },
  database: {
    host: "localhost",
    port: 5432,
    name: "user_profile_dev",
    user: "dev_user"
  },
  redis: {
    url: "redis://localhost:6379"
  },
  features: {
    enableTracing: true,
    enableMetrics: true,
    enableLogging: true
  }
};

async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'help';

  try {
    // Load configuration or use default
    let config = DEFAULT_CONFIG;
    const configPath = path.join(__dirname, '../src/infrastructure/developer/dev-config.json');
    
    if (fs.existsSync(configPath)) {
      try {
        config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      } catch (error) {
        console.warn('Could not parse config file, using default configuration');
      }
    } else {
      console.warn('Config file not found, using default configuration');
    }

    const orchestrator = new DeveloperExperienceOrchestrator(config);

    switch (command) {
      case 'init':
        await orchestrator.initialize();
        console.log('Developer environment initialized successfully!');
        break;

      case 'start':
        await orchestrator.startDevelopmentSession();
        console.log('Development session started!');
        console.log('Services available at:');
        console.log('- REST API: http://localhost:3001');
        console.log('- gRPC: localhost:50051');
        break;

      case 'stop':
        await orchestrator.stopDevelopmentSession();
        console.log('Development session stopped!');
        break;

      case 'shutdown':
        await orchestrator.shutdown();
        console.log('Developer environment shut down successfully!');
        break;

      case 'status':
        const status = await orchestrator.getEnvironmentStatus();
        console.log('Environment Status:');
        console.log(JSON.stringify(status, null, 2));
        break;

      case 'test':
        const testResults = await orchestrator.runTests();
        console.log('Test Results:');
        console.log(`Passed: ${testResults.passed}/${testResults.total}`);
        console.log(`Failed: ${testResults.failed}`);
        break;

      case 'logs':
        const serviceName = args[1];
        const logs = await orchestrator.getLogs(serviceName);
        console.log(logs);
        break;

      case 'report':
        const report = await orchestrator.generateDevelopmentReport();
        console.log(report);
        break;

      case 'openapi':
        const openapiSpec = await orchestrator.generateOpenAPISpec();
        console.log(openapiSpec);
        break;

      default:
        showHelp();
        break;
    }
  } catch (error: any) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

function showHelp() {
  console.log(`
Nexliox User Profile Service - Developer Environment CLI

Usage: npm run dev:<command>

Commands:
  init        Initialize the development environment
  start       Start the development session
  stop        Stop the development session
  shutdown    Shut down the development environment
  status      Show environment status
  test        Run tests
  logs [svc]  Show logs for a service
  report      Generate development report
  openapi     Generate OpenAPI specification

Examples:
  npm run dev:init
  npm run dev:start
  npm run dev:logs user-profile-service
  npm run dev:report
`);
}

if (require.main === module) {
  main();
}