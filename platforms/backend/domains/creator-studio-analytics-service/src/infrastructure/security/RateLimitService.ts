import { createClient, RedisClientType } from "redis";

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}

export class RateLimitService {
  private config: RateLimitConfig;
  private redisClient: RedisClientType | null = null;

  constructor(config: RateLimitConfig) {
    this.config = config;
    // Initialize Redis client if REDIS_URL is provided
    if (process.env.REDIS_URL) {
      this.redisClient = createClient({ url: process.env.REDIS_URL });
      this.redisClient.connect().catch(console.error);
    }
  }

  async isRateLimited(key: string): Promise<boolean> {
    if (!this.redisClient) {
      // If Redis is not available, use a simple in-memory fallback
      return this.inMemoryRateLimit(key);
    }

    try {
      const redisKey = `${this.config.keyPrefix}:${key}`;
      const current = await this.redisClient.incr(redisKey);

      if (current === 1) {
        // Set expiration time for the key
        await this.redisClient.expire(
          redisKey,
          Math.ceil(this.config.windowMs / 1000),
        );
      }

      return current > this.config.maxRequests;
    } catch (error) {
      console.error("Redis rate limiting error:", error);
      // Fallback to in-memory rate limiting if Redis fails
      return this.inMemoryRateLimit(key);
    }
  }

  private async inMemoryRateLimit(key: string): Promise<boolean> {
    // Simple in-memory rate limiting for fallback
    // Note: This won't work in a distributed environment
    const now = Date.now();
    const windowKey = `${this.config.keyPrefix}:${key}:${Math.floor(now / this.config.windowMs)}`;

    // Using a global map for demonstration - in production, you'd want a more robust solution
    const rateLimitStore: Map<string, { count: number; timestamp: number }> =
      new Map();

    const entry = rateLimitStore.get(windowKey) || { count: 0, timestamp: now };
    entry.count++;
    rateLimitStore.set(windowKey, entry);

    return entry.count > this.config.maxRequests;
  }

  async resetRateLimit(key: string): Promise<void> {
    if (!this.redisClient) {
      return;
    }

    try {
      const redisKey = `${this.config.keyPrefix}:${key}`;
      await this.redisClient.del(redisKey);
    } catch (error) {
      console.error("Error resetting rate limit:", error);
    }
  }

  // Middleware function for Fastify
  rateLimit() {
    return async (request: any, reply: any) => {
      const key = request.ip; // Use IP address as the rate limit key
      const isLimited = await this.isRateLimited(key);

      if (isLimited) {
        reply.status(429).send({
          error: "Too many requests",
          message: "Rate limit exceeded",
        });
        return reply;
      }
    };
  }
}
