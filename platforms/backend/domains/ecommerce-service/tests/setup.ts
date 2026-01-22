// Test setup file
// This file runs before all tests

// Set environment variables for testing
process.env.NODE_ENV = 'test';

// Mock console methods to reduce noise in test output
if (!process.env.VERBOSE) {
  console.log = jest.fn();
  console.info = jest.fn();
  console.warn = jest.fn();
  console.error = jest.fn();
}

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});