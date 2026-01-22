/**
 * Redis client for caching and session management
 */

import { createClient, RedisClientType } from 'redis';

export class RedisClient {
  private client: RedisClientType | null = null;
  private isConnected: boolean = false;

  constructor(private readonly redisUrl: string) {}

  /**
   * Connect to Redis
   */
  async connect(): Promise<void> {
    if (this.isConnected) {
      return;
    }

    try {
      this.client = createClient({
        url: this.redisUrl
      });

      this.client.on('error', (err) => {
        console.error('Redis Client Error', err);
      });

      await this.client.connect();
      this.isConnected = true;
      console.log('Connected to Redis');
    } catch (error) {
      console.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    if (this.client && this.isConnected) {
      await this.client.quit();
      this.isConnected = false;
      console.log('Disconnected from Redis');
    }
  }

  /**
   * Get a value from Redis
   * @param key The key to retrieve
   * @returns The value or null if not found
   */
  async get(key: string): Promise<string | null> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    return await this.client.get(key);
  }

  /**
   * Set a value in Redis
   * @param key The key to set
   * @param value The value to set
   * @param expireTimeInSeconds Optional expiration time in seconds
   */
  async set(key: string, value: string, expireTimeInSeconds?: number): Promise<void> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    if (expireTimeInSeconds) {
      await this.client.setEx(key, expireTimeInSeconds, value);
    } else {
      await this.client.set(key, value);
    }
  }

  /**
   * Set a value in Redis with expiration
   * @param key The key to set
   * @param expireTimeInSeconds Expiration time in seconds
   * @param value The value to set
   */
  async setEx(key: string, expireTimeInSeconds: number, value: string): Promise<void> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    await this.client.setEx(key, expireTimeInSeconds, value);
  }

  /**
   * Delete a key from Redis
   * @param key The key to delete
   */
  async del(key: string): Promise<void> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    await this.client.del(key);
  }

  /**
   * Check if a key exists in Redis
   * @param key The key to check
   * @returns True if the key exists, false otherwise
   */
  async exists(key: string): Promise<boolean> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    const result = await this.client.exists(key);
    return result > 0;
  }

  /**
   * Increment a key's value in Redis
   * @param key The key to increment
   * @returns The new value
   */
  async incr(key: string): Promise<number> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    return await this.client.incr(key);
  }

  /**
   * Publish a message to a Redis channel
   */
  async publish(channel: string, message: string): Promise<void> {
    if (!this.isConnected || !this.client) {
      throw new Error('Redis client not connected');
    }

    try {
      await this.client.publish(channel, message);
    } catch (error) {
      console.warn('Failed to publish to Redis channel', channel, error);
    }
  }
}