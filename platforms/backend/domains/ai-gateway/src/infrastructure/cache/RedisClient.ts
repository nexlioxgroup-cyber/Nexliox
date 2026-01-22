import { createClient, RedisClientType } from "redis";
import { getConfig } from "../../bootstrap/config";

class RedisClient {
  private static instance: RedisClient;
  private client: RedisClientType;

  private constructor() {
    const config = getConfig();
    
    this.client = createClient({
      socket: {
        host: config.redisHost,
        port: config.redisPort,
        reconnectStrategy: (retries: number) => {
          // Exponential backoff with max delay of 30 seconds
          return Math.min(retries * 50, 30000);
        }
      }
    });

    // Log connection errors
    this.client.on("error", (err) => {
      console.error("Redis Client Error", err);
    });

    // Connect to Redis
    this.client.connect().catch((err) => {
      console.error("Failed to connect to Redis", err);
    });
  }

  public static getInstance(): RedisClient {
    if (!RedisClient.instance) {
      RedisClient.instance = new RedisClient();
    }
    return RedisClient.instance;
  }

  public getClient(): RedisClientType {
    return this.client;
  }

  public async close(): Promise<void> {
    await this.client.quit();
  }
}

export default RedisClient;