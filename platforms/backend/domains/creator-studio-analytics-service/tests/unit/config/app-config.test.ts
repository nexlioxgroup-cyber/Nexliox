import { loadConfig } from "../../../src/config/app-config";
import { envSchema } from "../../../src/config/env-schema";

// Mock process.env
const originalEnv = process.env;

describe("app-config", () => {
  beforeEach(() => {
    // Reset process.env to original state
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    // Restore original process.env
    process.env = originalEnv;
    jest.clearAllMocks();
  });

  describe("loadConfig", () => {
    it("should load configuration with default values", () => {
      // Set required environment variables
      process.env.NEXLIOX_DB_HOST = "localhost";
      process.env.NEXLIOX_DB_NAME = "test_db";
      process.env.NEXLIOX_DB_USER = "test_user";
      process.env.NEXLIOX_DB_PASSWORD_REF = "test_password";
      process.env.NEXLIOX_REDIS_URL = "redis://localhost:6379";
      process.env.NEXLIOX_KAFKA_BROKERS = "localhost:9092";
      process.env.NEXLIOX_JWT_SECRET_REF = "test_jwt_secret";
      process.env.NEXLIOX_CLICKHOUSE_HOST = "localhost";

      const config = loadConfig();

      expect(config).toEqual({
        env: "development",
        port: 3000,
        database: {
          host: "localhost",
          port: 5432,
          name: "test_db",
          user: "test_user",
          passwordRef: "test_password",
        },
        redis: {
          url: "redis://localhost:6379",
        },
        kafka: {
          brokers: ["localhost:9092"],
        },
        jwt: {
          secretRef: "test_jwt_secret",
          algorithm: "RS256",
          expiresIn: "15m",
        },
        clickhouse: {
          host: "localhost",
          port: 8123,
        },
        logLevel: "debug",
        corsOrigin: "*",
      });
    });

    it("should load configuration for production environment", () => {
      // Set environment variables including production env
      process.env.NEXLIOX_ENV = "production";
      process.env.NEXLIOX_CREATOR_STUDIO_PORT = "8080";
      process.env.NEXLIOX_DB_HOST = "prod-db-host";
      process.env.NEXLIOX_DB_PORT = "5433";
      process.env.NEXLIOX_DB_NAME = "prod_db";
      process.env.NEXLIOX_DB_USER = "prod_user";
      process.env.NEXLIOX_DB_PASSWORD_REF = "prod_password";
      process.env.NEXLIOX_REDIS_URL = "redis://prod-redis:6379";
      process.env.NEXLIOX_KAFKA_BROKERS = "kafka1:9092,kafka2:9092";
      process.env.NEXLIOX_JWT_SECRET_REF = "prod_jwt_secret";
      process.env.NEXLIOX_CLICKHOUSE_HOST = "prod-clickhouse";
      process.env.NEXLIOX_CLICKHOUSE_PORT = "8124";

      const config = loadConfig();

      expect(config).toEqual({
        env: "production",
        port: 8080,
        database: {
          host: "prod-db-host",
          port: 5433,
          name: "prod_db",
          user: "prod_user",
          passwordRef: "prod_password",
        },
        redis: {
          url: "redis://prod-redis:6379",
        },
        kafka: {
          brokers: ["kafka1:9092", "kafka2:9092"],
        },
        jwt: {
          secretRef: "prod_jwt_secret",
          algorithm: "RS256",
          expiresIn: "15m",
        },
        clickhouse: {
          host: "prod-clickhouse",
          port: 8124,
        },
        logLevel: "info",
        corsOrigin: "https://studio.nexliox.com",
      });
    });

    it("should throw error for missing required environment variables", () => {
      // Don't set required environment variables
      expect(() => loadConfig()).toThrow("Environment variable validation error");
    });
  });
});