import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { config } from '../../config/config';

describe('Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it('should have default values when environment variables are not set', () => {
    // Remove environment variables to test defaults
    delete process.env.PORT;
    delete process.env.HOST;
    delete process.env.CORS_ORIGIN;
    delete process.env.JWT_SECRET;
    delete process.env.JWT_EXPIRATION;
    delete process.env.DB_HOST;
    delete process.env.DB_PORT;
    delete process.env.DB_NAME;
    delete process.env.DB_USER;
    delete process.env.DB_PASSWORD;
    delete process.env.DB_SSL;
    delete process.env.DB_MAX_CONNECTIONS;
    delete process.env.REDIS_HOST;
    delete process.env.REDIS_PORT;
    delete process.env.REDIS_PASSWORD;
    delete process.env.KAFKA_BROKERS;
    delete process.env.KAFKA_CLIENT_ID;
    delete process.env.RATE_LIMIT_MAX;
    delete process.env.RATE_LIMIT_WINDOW;
    delete process.env.SLA_DEFAULT_TIER;
    delete process.env.SLA_AUTO_CLOSE_DAYS;
    delete process.env.SLA_CHECK_INTERVAL;
    delete process.env.LOG_LEVEL;
    delete process.env.OPENAI_API_KEY;
    delete process.env.EMBEDDING_SERVICE_URL;

    // Re-import the config module to get default values
    jest.resetModules();
    const { config: reloadedConfig } = require('../../config/config');

    expect(reloadedConfig.port).toBe(3000);
    expect(reloadedConfig.host).toBe('localhost');
    expect(reloadedConfig.corsOrigin).toBe('*');
    expect(reloadedConfig.jwtSecret).toBe('help-support-secret');
    expect(reloadedConfig.jwtExpiration).toBe('24h');
    expect(reloadedConfig.db.host).toBe('localhost');
    expect(reloadedConfig.db.port).toBe(5432);
    expect(reloadedConfig.db.database).toBe('help_support_db');
    expect(reloadedConfig.db.user).toBe('help_support_user');
    expect(reloadedConfig.db.password).toBe('help_support_password');
    expect(reloadedConfig.db.ssl).toBe(false);
    expect(reloadedConfig.db.maxConnections).toBe(10);
    expect(reloadedConfig.redis.host).toBe('localhost');
    expect(reloadedConfig.redis.port).toBe(6379);
    expect(reloadedConfig.rateLimit.maxRequests).toBe(100);
    expect(reloadedConfig.rateLimit.timeWindow).toBe('1 minute');
    expect(reloadedConfig.sla.defaultTier).toBe('standard');
    expect(reloadedConfig.sla.autoCloseDays).toBe(30);
    expect(reloadedConfig.sla.slaCheckInterval).toBe(5);
    expect(reloadedConfig.logLevel).toBe('info');
  });

  it('should use environment variables when set', () => {
    // Set environment variables
    process.env.PORT = '4000';
    process.env.HOST = '0.0.0.0';
    process.env.CORS_ORIGIN = 'https://example.com';
    process.env.JWT_SECRET = 'custom-secret';
    process.env.JWT_EXPIRATION = '48h';
    process.env.DB_HOST = 'db.example.com';
    process.env.DB_PORT = '5433';
    process.env.DB_NAME = 'custom_db';
    process.env.DB_USER = 'custom_user';
    process.env.DB_PASSWORD = 'custom_password';
    process.env.DB_SSL = 'true';
    process.env.DB_MAX_CONNECTIONS = '20';
    process.env.REDIS_HOST = 'redis.example.com';
    process.env.REDIS_PORT = '6380';
    process.env.REDIS_PASSWORD = 'redis_password';
    process.env.KAFKA_BROKERS = 'kafka1.example.com:9092,kafka2.example.com:9092';
    process.env.KAFKA_CLIENT_ID = 'custom-client';
    process.env.RATE_LIMIT_MAX = '200';
    process.env.RATE_LIMIT_WINDOW = '5 minutes';
    process.env.SLA_DEFAULT_TIER = 'premium';
    process.env.SLA_AUTO_CLOSE_DAYS = '60';
    process.env.SLA_CHECK_INTERVAL = '10';
    process.env.LOG_LEVEL = 'debug';
    process.env.OPENAI_API_KEY = 'sk-custom-key';
    process.env.EMBEDDING_SERVICE_URL = 'https://embeddings.example.com';

    // Re-import the config module to get environment variable values
    jest.resetModules();
    const { config: reloadedConfig } = require('../../config/config');

    expect(reloadedConfig.port).toBe(4000);
    expect(reloadedConfig.host).toBe('0.0.0.0');
    expect(reloadedConfig.corsOrigin).toBe('https://example.com');
    expect(reloadedConfig.jwtSecret).toBe('custom-secret');
    expect(reloadedConfig.jwtExpiration).toBe('48h');
    expect(reloadedConfig.db.host).toBe('db.example.com');
    expect(reloadedConfig.db.port).toBe(5433);
    expect(reloadedConfig.db.database).toBe('custom_db');
    expect(reloadedConfig.db.user).toBe('custom_user');
    expect(reloadedConfig.db.password).toBe('custom_password');
    expect(reloadedConfig.db.ssl).toBe(true);
    expect(reloadedConfig.db.maxConnections).toBe(20);
    expect(reloadedConfig.redis.host).toBe('redis.example.com');
    expect(reloadedConfig.redis.port).toBe(6380);
    expect(reloadedConfig.redis.password).toBe('redis_password');
    expect(reloadedConfig.kafka.brokers).toEqual(['kafka1.example.com:9092', 'kafka2.example.com:9092']);
    expect(reloadedConfig.kafka.clientId).toBe('custom-client');
    expect(reloadedConfig.rateLimit.maxRequests).toBe(200);
    expect(reloadedConfig.rateLimit.timeWindow).toBe('5 minutes');
    expect(reloadedConfig.sla.defaultTier).toBe('premium');
    expect(reloadedConfig.sla.autoCloseDays).toBe(60);
    expect(reloadedConfig.sla.slaCheckInterval).toBe(10);
    expect(reloadedConfig.logLevel).toBe('debug');
    expect(reloadedConfig.externalServices.openaiApiKey).toBe('sk-custom-key');
    expect(reloadedConfig.externalServices.embeddingServiceUrl).toBe('https://embeddings.example.com');
  });

  it('should parse integer environment variables correctly', () => {
    process.env.PORT = '8080';
    process.env.DB_PORT = '3306';
    process.env.REDIS_PORT = '7379';
    process.env.DB_MAX_CONNECTIONS = '50';
    process.env.RATE_LIMIT_MAX = '500';
    process.env.SLA_AUTO_CLOSE_DAYS = '90';
    process.env.SLA_CHECK_INTERVAL = '15';

    // Re-import the config module to get environment variable values
    jest.resetModules();
    const { config: reloadedConfig } = require('../../config/config');

    expect(reloadedConfig.port).toBe(8080);
    expect(reloadedConfig.db.port).toBe(3306);
    expect(reloadedConfig.redis.port).toBe(7379);
    expect(reloadedConfig.db.maxConnections).toBe(50);
    expect(reloadedConfig.rateLimit.maxRequests).toBe(500);
    expect(reloadedConfig.sla.autoCloseDays).toBe(90);
    expect(reloadedConfig.sla.slaCheckInterval).toBe(15);
  });

  it('should split comma-separated values correctly', () => {
    process.env.KAFKA_BROKERS = 'broker1:9092,broker2:9092,broker3:9092';

    // Re-import the config module to get environment variable values
    jest.resetModules();
    const { config: reloadedConfig } = require('../../config/config');

    expect(reloadedConfig.kafka.brokers).toEqual([
      'broker1:9092',
      'broker2:9092',
      'broker3:9092'
    ]);
  });
});