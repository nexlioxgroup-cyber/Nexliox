// Test setup file
import 'reflect-metadata';

// Mock environment variables for tests
process.env.NEXLIOX_ENV = 'test';
process.env.NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT = '3000';
process.env.NEXLIOX_KNOWLEDGE_QA_DB_HOST = 'localhost';
process.env.NEXLIOX_KNOWLEDGE_QA_DB_PORT = '5432';
process.env.NEXLIOX_KNOWLEDGE_QA_DB_NAME = 'knowledge_qa_test';
process.env.NEXLIOX_KNOWLEDGE_QA_DB_USER = 'knowledge_qa_user';
process.env.NEXLIOX_KNOWLEDGE_QA_DB_PASSWORD = 'knowledge_qa_password';
process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_HOST = 'localhost';
process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_PORT = '6379';
process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_BROKERS = 'localhost:9092';
process.env.NEXLIOX_KNOWLEDGE_QA_AI_GATEWAY_URL = 'http://localhost:8000';
process.env.NEXLIOX_KNOWLEDGE_QA_JWT_SECRET = 'test-secret';
process.env.NEXLIOX_KNOWLEDGE_QA_JWT_ALGORITHM = 'RS256';

// Mock database initialization
jest.mock('../src/infrastructure/database', () => {
  const mockPool = {
    query: jest.fn(),
    connect: jest.fn(),
    end: jest.fn()
  };
  
  return {
    initializeDatabase: jest.fn().mockResolvedValue(undefined),
    getDatabasePool: () => mockPool
  };
});

// Mock console methods to reduce test output noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
};

// Mock process.exit to prevent tests from exiting the process
const originalProcessExit = process.exit;
process.exit = jest.fn() as any;

// Restore process.exit after all tests
afterAll(() => {
  process.exit = originalProcessExit;
});