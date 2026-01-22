import { createClient, RedisClientType } from 'redis';
import { logger } from '@bootstrap/logger';

let redisClient: RedisClientType | null = null;

export interface RedisConfig {
  host: string;
  port: number;
  username?: string;
  password?: string;
  db?: number;
  tls?: boolean;
  connectTimeout?: number;
  commandTimeout?: number;
  maxRetries?: number;
  retryDelay?: number;
}

export async function initializeRedis(config?: Partial<RedisConfig>): Promise<void> {
  // Default configuration
  const defaultConfig: RedisConfig = {
    host: process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_HOST || 'localhost',
    port: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_PORT || '6379', 10),
    username: process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_USERNAME,
    password: process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_PASSWORD,
    db: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_DB || '0', 10),
    tls: process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_TLS === 'true',
    connectTimeout: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_CONNECT_TIMEOUT || '5000', 10),
    commandTimeout: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_COMMAND_TIMEOUT || '5000', 10),
    maxRetries: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_MAX_RETRIES || '10', 10),
    retryDelay: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_REDIS_RETRY_DELAY || '50', 10)
  };

  // Merge provided config with defaults
  const finalConfig: RedisConfig = { ...defaultConfig, ...config };

  // Log configuration (without sensitive data)
  logger.info({
    host: finalConfig.host,
    port: finalConfig.port,
    db: finalConfig.db,
    tls: finalConfig.tls,
    connectTimeout: finalConfig.connectTimeout,
    commandTimeout: finalConfig.commandTimeout,
    maxRetries: finalConfig.maxRetries
  }, 'Initializing Redis connection');

  redisClient = createClient({
    socket: {
      host: finalConfig.host,
      port: finalConfig.port,
      tls: finalConfig.tls,
      connectTimeout: finalConfig.connectTimeout,
      reconnectStrategy: (retries: number) => {
        if (retries > (finalConfig.maxRetries || 10)) {
          logger.error('Redis reconnect attempts exceeded');
          return new Error('Redis reconnect attempts exceeded');
        }
        return Math.min(retries * (finalConfig.retryDelay || 50), 2000);
      }
    },
    username: finalConfig.username,
    password: finalConfig.password,
    database: finalConfig.db
  });

  redisClient.on('error', (err) => {
    logger.error('Redis Client Error', err);
  });

  redisClient.on('connect', () => {
    logger.info('Redis Client Connected');
  });

  redisClient.on('reconnecting', () => {
    logger.info('Redis Client Reconnecting');
  });

  redisClient.on('ready', () => {
    logger.info('Redis Client Ready');
  });

  try {
    await redisClient.connect();
  } catch (err) {
    logger.error({ err: err instanceof Error ? err.message : String(err) }, 'Failed to connect to Redis');
    throw err;
  }
}

export function getRedisClient(): RedisClientType {
  if (!redisClient) {
    throw new Error('Redis not initialized. Call initializeRedis() first.');
  }
  return redisClient;
}