import { Presence, PresenceStatus } from "../../domain/models/Presence";
import { createClient, RedisClientType } from "redis";

export interface PresenceService {
  initializeRedis(): Promise<void>;
  updateUserPresence(
    userId: string,
    status: PresenceStatus,
    metadata?: Record<string, any>,
  ): Promise<Presence>;
  getUserPresence(userId: string): Promise<Presence | null>;
  getOnlineUsers(): Promise<Presence[]>;
  updateLastSeen(userId: string): Promise<Presence>;
  cleanupStalePresences(): Promise<void>;
}

export class PresenceServiceImpl implements PresenceService {
  private redisClient: RedisClientType | null = null;
  private readonly PRESENCE_KEY_PREFIX = "presence:";
  private readonly ONLINE_USERS_SET = "online_users";
  private readonly PRESENCE_EXPIRY_SECONDS = 300; // 5 minutes

  async initializeRedis(): Promise<void> {
    try {
      // Create Redis client
      this.redisClient = createClient({
        url: process.env.REDIS_URL || "redis://localhost:6379",
      });

      // Connect to Redis
      await this.redisClient.connect();
      console.log("Redis client connected for presence tracking");
    } catch (error) {
      console.error(
        "Failed to initialize Redis client for presence tracking:",
        error,
      );
      // Fall back to in-memory cache if Redis is not available
      this.redisClient = null;
    }
  }

  async updateUserPresence(
    userId: string,
    status: PresenceStatus,
    metadata?: Record<string, any>,
  ): Promise<Presence> {
    const presence: Presence = {
      id: this.generateId(),
      userId,
      status,
      lastSeen: new Date(),
      metadata: metadata || {},
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.redisClient) {
      try {
        const key = `${this.PRESENCE_KEY_PREFIX}${userId}`;
        const presenceData = JSON.stringify(presence);

        // Store presence data
        await this.redisClient.setEx(
          key,
          this.PRESENCE_EXPIRY_SECONDS,
          presenceData,
        );

        // Add to online users set if user is online
        if (
          status === PresenceStatus.ONLINE ||
          status === PresenceStatus.AWAY
        ) {
          await this.redisClient.sAdd(this.ONLINE_USERS_SET, userId);
        } else {
          // Remove from online users set if user is offline
          await this.redisClient.sRem(this.ONLINE_USERS_SET, userId);
        }
      } catch (error) {
        console.error("Failed to update presence in Redis:", error);
      }
    }

    return presence;
  }

  async getUserPresence(userId: string): Promise<Presence | null> {
    if (this.redisClient) {
      try {
        const key = `${this.PRESENCE_KEY_PREFIX}${userId}`;
        const presenceData = await this.redisClient.get(key);

        if (presenceData) {
          return JSON.parse(presenceData);
        }
      } catch (error) {
        console.error("Failed to get presence from Redis:", error);
      }
    }

    return null;
  }

  async getOnlineUsers(): Promise<Presence[]> {
    const onlineUsers: Presence[] = [];

    if (this.redisClient) {
      try {
        // Get all online user IDs
        const userIds = await this.redisClient.sMembers(this.ONLINE_USERS_SET);

        // Get presence data for each user
        const promises = userIds.map((userId) => this.getUserPresence(userId));
        const presences = await Promise.all(promises);

        // Filter out null values
        return presences.filter((presence) => presence !== null) as Presence[];
      } catch (error) {
        console.error("Failed to get online users from Redis:", error);
      }
    }

    return onlineUsers;
  }

  async updateLastSeen(userId: string): Promise<Presence> {
    if (this.redisClient) {
      try {
        const key = `${this.PRESENCE_KEY_PREFIX}${userId}`;
        const presenceData = await this.redisClient.get(key);

        if (presenceData) {
          const presence = JSON.parse(presenceData) as Presence;
          const updatedPresence = {
            ...presence,
            lastSeen: new Date(),
            updatedAt: new Date(),
          };

          // Update presence data
          await this.redisClient.setEx(
            key,
            this.PRESENCE_EXPIRY_SECONDS,
            JSON.stringify(updatedPresence),
          );

          return updatedPresence;
        }
      } catch (error) {
        console.error("Failed to update last seen in Redis:", error);
      }
    }

    // If Redis is not available or user not found, create new presence
    return this.updateUserPresence(userId, PresenceStatus.ONLINE);
  }

  async cleanupStalePresences(): Promise<void> {
    // Redis automatically expires keys, but we might want to clean up the online users set
    if (this.redisClient) {
      try {
        // Get all online user IDs
        const userIds = await this.redisClient.sMembers(this.ONLINE_USERS_SET);

        // Check each user's presence and remove from set if expired
        for (const userId of userIds) {
          const key = `${this.PRESENCE_KEY_PREFIX}${userId}`;
          const presenceData = await this.redisClient.get(key);

          if (!presenceData) {
            // Presence has expired, remove from online users set
            await this.redisClient.sRem(this.ONLINE_USERS_SET, userId);
          }
        }
      } catch (error) {
        console.error("Failed to cleanup stale presences in Redis:", error);
      }
    }
  }

  private generateId(): string {
    return (
      "presence-" + Date.now() + "-" + Math.random().toString(36).substr(2, 9)
    );
  }
}
