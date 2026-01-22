import Redis from 'ioredis';
import { Config } from './config';

export async function connectRedis(config: Config): Promise<Redis> {
  const redis = new Redis(config.redisUrl);

  redis.on('connect', () => {
    console.log('Redis connection established');
  });

  redis.on('error', (error) => {
    console.error('Redis connection error:', error);
  });

  // Test the connection
  try {
    await redis.ping();
  } catch (error) {
    console.error('Failed to ping Redis:', error);
    throw error;
  }

  return redis;
}