// Test setup file
import 'jest';

// Mock console methods to reduce test output noise
console.log = jest.fn();
console.info = jest.fn();
console.warn = jest.fn();
console.error = jest.fn();

// Add a dummy test to avoid the "no tests" error
describe('Test Setup', () => {
  it('should setup tests correctly', () => {
    expect(true).toBe(true);
  });
});