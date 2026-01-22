// Test setup file to mock database connections and other external dependencies
import * as dotenv from "dotenv";

// Load test environment variables
dotenv.config({ path: ".env.test" });

// Mock uuid to generate predictable IDs
jest.mock("uuid", () => ({
  v4: jest.fn(() => "mock-uuid-" + Math.floor(Math.random() * 1000)),
}));

// Mock pg module to avoid actual database connections in unit tests
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery,
  end: jest.fn().mockResolvedValue(undefined),
};

jest.mock("../src/infrastructure/database/connection", () => ({
  pool: mockPool,
}));

// Mock redis
jest.mock("redis", () => ({
  createClient: jest.fn().mockReturnValue({
    connect: jest.fn().mockResolvedValue(undefined),
    quit: jest.fn().mockResolvedValue(undefined),
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue("OK"),
  }),
}));

// Mock aws-sdk
jest.mock("aws-sdk", () => {
  return {
    S3: jest.fn().mockImplementation(() => ({
      upload: jest.fn().mockReturnThis(),
      promise: jest.fn().mockResolvedValue({ Location: "mock-location" }),
    })),
  };
});

// Export mock functions for use in tests
export { mockQuery, mockPool };

console.log("Test environment setup complete");