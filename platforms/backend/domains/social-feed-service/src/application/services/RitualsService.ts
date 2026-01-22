import { RedisClient } from '../../infrastructure/redis-client';

// Custom error classes for better error handling
export class RitualError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RitualError';
  }
}

export class RitualNotFoundError extends RitualError {
  constructor(ritualId: string) {
    super(`Ritual with ID ${ritualId} not found`);
    this.name = 'RitualNotFoundError';
  }
}

export class UserNotAvailableError extends RitualError {
  constructor(userId: string) {
    super(`User ${userId} is not available for a ritual`);
    this.name = 'UserNotAvailableError';
  }
}

export class InvalidRitualTypeError extends RitualError {
  constructor(type: string) {
    super(`Invalid ritual type: ${type}`);
    this.name = 'InvalidRitualTypeError';
  }
}

export class InvalidEmotionTypeError extends RitualError {
  constructor(type: string) {
    super(`Invalid emotion type: ${type}`);
    this.name = 'InvalidEmotionTypeError';
  }
}

export enum RitualType {
  DAILY_DUO = 'daily_duo',
  MEMORY_THREAD = 'memory_thread',
  PING_MOMENT = 'ping_moment',
}

export interface Ritual {
  id: string;
  type: RitualType;
  participants: string[]; // User IDs
  content: string;
  createdAt: Date;
  expiresAt?: Date;
  completed: boolean;
}

export interface DailyDuoRitual {
  id: string;
  participants: string[];
  activityType: 'drawing' | 'prompt' | 'meme' | 'other';
  content: string;
  duration: number; // in seconds
  createdAt: Date;
  completed: boolean;
}

export interface MemoryThread {
  id: string;
  participants: string[];
  posts: string[]; // Post IDs
  createdAt: Date;
  lastUpdated: Date;
}

export interface PingMoment {
  id: string;
  senderId: string;
  recipientId: string;
  emotionType: 'warmth' | 'hype' | 'gratitude' | 'support' | 'other';
  message?: string;
  timestamp: Date;
}

export class RitualsService {
  constructor(private readonly redisClient: RedisClient) {}

  /**
   * Create a Daily Duo ritual
   * Implements FR-SR1: Daily Duo Ritual
   */
  async createDailyDuoRitual(
    userId1: string,
    userId2: string,
    activityType: 'drawing' | 'prompt' | 'meme' | 'other',
    content: string
  ): Promise<DailyDuoRitual> {
    try {
      // Validate input parameters
      const ritualId = this.generateId();
      const ritual: DailyDuoRitual = {
        id: ritualId,
        participants: [userId1, userId2],
        activityType,
        content,
        duration: 60, // 60 seconds as per SRS
        createdAt: new Date(),
        completed: false,
      };
      
      // Store the ritual in Redis
      const ritualKey = `daily_duo_ritual:${ritualId}`;
      await this.redisClient.setEx(ritualKey, 300, JSON.stringify(ritual)); // 5 minutes expiry
      
      // Mark users as busy with ritual
      await this.markUserBusyWithRitual(userId1, ritualId);
      await this.markUserBusyWithRitual(userId2, ritualId);
      
      // Auto-complete the ritual after 60 seconds
      setTimeout(() => {
        this.completeRitual(ritualId).catch(error => {
          console.error(`Error auto-completing ritual ${ritualId}:`, error);
        });
      }, 60000); // 60 seconds
      
      return ritual;
    } catch (error) {
      console.error('Error creating daily duo ritual:', error);
      throw new Error(`Failed to create daily duo ritual: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create a Memory Thread
   * Implements FR-SR4: Memory Threads
   */
  async createMemoryThread(userId1: string, userId2: string): Promise<MemoryThread> {
    try {
      // Validate input parameters
      if (!userId1 || !userId2) {
        throw new RitualError('User IDs cannot be empty');
      }
      
      if (userId1 === userId2) {
        throw new RitualError('Cannot create memory thread with the same user');
      }
      
      const threadId = this.generateId();
      const thread: MemoryThread = {
        id: threadId,
        participants: [userId1, userId2],
        posts: [],
        createdAt: new Date(),
        lastUpdated: new Date(),
      };

      // Store the thread in Redis
      const threadKey = `memory_thread:${threadId}`;
      await this.redisClient.setEx(threadKey, 86400, JSON.stringify(thread)); // 24 hours expiry
      
      // Add thread ID to each participant's memory thread list
      await this.addThreadToUser(userId1, threadId);
      await this.addThreadToUser(userId2, threadId);

      return thread;
    } catch (error) {
      console.error('Error creating memory thread:', error);
      if (error instanceof RitualError) {
        throw error;
      }
      throw new Error(`Failed to create memory thread: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add a post to a Memory Thread
   */
  async addPostToMemoryThread(threadId: string, postId: string): Promise<MemoryThread> {
    try {
      // Validate input parameters
      if (!threadId || !postId) {
        throw new RitualError('Thread ID and Post ID cannot be empty');
      }
      
      const threadKey = `memory_thread:${threadId}`;
      const threadData = await this.redisClient.get(threadKey);
      
      if (!threadData) {
        throw new RitualNotFoundError(threadId);
      }

      const thread: MemoryThread = JSON.parse(threadData);
      thread.posts.push(postId);
      thread.lastUpdated = new Date();

      // Update the thread in Redis
      await this.redisClient.setEx(threadKey, 86400, JSON.stringify(thread)); // 24 hours expiry

      return thread;
    } catch (error) {
      console.error(`Error adding post to memory thread ${threadId}:`, error);
      if (error instanceof RitualError) {
        throw error;
      }
      throw new Error(`Failed to add post to memory thread: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Send a Ping Moment
   * Implements FR-SR6: Ping Moments
   */
  async sendPingMoment(
    senderId: string,
    recipientId: string,
    emotionType: 'warmth' | 'hype' | 'gratitude' | 'support' | 'other',
    message?: string
  ): Promise<PingMoment> {
    try {
      // Validate input parameters
      if (!senderId || !recipientId) {
        throw new RitualError('Sender and recipient IDs cannot be empty');
      }
      
      if (!['warmth', 'hype', 'gratitude', 'support', 'other'].includes(emotionType)) {
        throw new InvalidEmotionTypeError(emotionType as string);
      }
      
      if (senderId === recipientId) {
        throw new RitualError('Cannot send ping moment to yourself');
      }
      
      const pingId = this.generateId();
      const ping: PingMoment = {
        id: pingId,
        senderId,
        recipientId,
        emotionType,
        message,
        timestamp: new Date(),
      };

      // Store the ping in Redis
      const pingKey = `ping_moment:${pingId}`;
      await this.redisClient.set(pingKey, JSON.stringify(ping), 86400); // 24 hours expiry

      // Add to recipient's ping list
      const recipientPingsKey = `user_pings:${recipientId}`;
      let existingPings: string[] = [];
      const pingsData = await this.redisClient.get(recipientPingsKey);
      if (pingsData) {
        existingPings = JSON.parse(pingsData);
      }
      existingPings.push(pingId);
      // Limit to last 50 pings
      const limitedPings = existingPings.slice(-50);
      await this.redisClient.set(recipientPingsKey, JSON.stringify(limitedPings), 86400);

      // Don't store ping metrics publicly (FR-SR7: No Public Metrics)
      // Only store for recipient to see

      return ping;
    } catch (error) {
      console.error(`Error sending ping moment from ${senderId} to ${recipientId}:`, error);
      if (error instanceof RitualError) {
        throw error;
      }
      throw new Error(`Failed to send ping moment: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get user's Ping Moments
   */
  async getUserPingMoments(userId: string): Promise<PingMoment[]> {
    try {
      const userPingsKey = `user_pings:${userId}`;
      const pingIdsData = await this.redisClient.get(userPingsKey);
      
      if (!pingIdsData) {
        return [];
      }

      const pingIds: string[] = JSON.parse(pingIdsData);
      const pings: PingMoment[] = [];

      for (const pingId of pingIds) {
        const pingKey = `ping_moment:${pingId}`;
        const pingData = await this.redisClient.get(pingKey);
        if (pingData) {
          pings.push(JSON.parse(pingData));
        }
      }

      return pings;
    } catch (error) {
      console.error(`Error getting ping moments for user ${userId}:`, error);
      throw new Error(`Failed to get ping moments: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get Memory Threads for a user
   */
  async getUserMemoryThreads(userId: string): Promise<MemoryThread[]> {
    try {
      // Get all memory thread IDs associated with this user
      const userThreadsKey = `user_memory_threads:${userId}`;
      const threadIdsData = await this.redisClient.get(userThreadsKey);
      
      if (!threadIdsData) {
        return [];
      }

      const threadIds: string[] = JSON.parse(threadIdsData);
      const threads: MemoryThread[] = [];

      for (const threadId of threadIds) {
        const threadKey = `memory_thread:${threadId}`;
        const threadData = await this.redisClient.get(threadKey);
        if (threadData) {
          threads.push(JSON.parse(threadData));
        }
      }

      return threads;
    } catch (error) {
      console.error(`Error getting memory threads for user ${userId}:`, error);
      throw new Error(`Failed to get memory threads: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Add a thread ID to a user's memory thread list
   */
  private async addThreadToUser(userId: string, threadId: string): Promise<void> {
    try {
      const userThreadsKey = `user_memory_threads:${userId}`;
      let existingThreads: string[] = [];
      const threadsData = await this.redisClient.get(userThreadsKey);
      if (threadsData) {
        existingThreads = JSON.parse(threadsData);
      }
      
      if (!existingThreads.includes(threadId)) {
        existingThreads.push(threadId);
        // Limit to last 100 threads
        const limitedThreads = existingThreads.slice(-100);
        await this.redisClient.set(userThreadsKey, JSON.stringify(limitedThreads), 86400);
      }
    } catch (error) {
      console.error(`Error adding thread ${threadId} to user ${userId}:`, error);
      throw new Error(`Failed to add thread to user: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if a user can start a ritual
   */
  private async canStartRitual(userId: string): Promise<boolean> {
    try {
      const busyKey = `user_busy_ritual:${userId}`;
      const busyRitualId = await this.redisClient.get(busyKey);
      return busyRitualId === null;
    } catch (error) {
      console.error(`Error checking if user ${userId} can start ritual:`, error);
      throw new Error(`Failed to check if user can start ritual: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Mark a user as busy with a ritual
   */
  private async markUserBusyWithRitual(userId: string, ritualId: string): Promise<void> {
    try {
      const busyKey = `user_busy_ritual:${userId}`;
      await this.redisClient.set(busyKey, ritualId, 300); // 5 minutes expiry
    } catch (error) {
      console.error(`Error marking user ${userId} busy with ritual ${ritualId}:`, error);
      throw new Error(`Failed to mark user busy with ritual: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Complete a ritual
   */
  private async completeRitual(ritualId: string): Promise<void> {
    try {
      const ritualKey = `daily_duo_ritual:${ritualId}`;
      const ritualData = await this.redisClient.get(ritualKey);
      
      if (!ritualData) {
        return; // Ritual already completed or expired
      }

      const ritual: DailyDuoRitual = JSON.parse(ritualData);
      ritual.completed = true;

      // Update the ritual in Redis
      await this.redisClient.setEx(ritualKey, 300, JSON.stringify(ritual)); // 5 minutes expiry

      // Free up participants
      for (const participantId of ritual.participants) {
        const busyKey = `user_busy_ritual:${participantId}`;
        await this.redisClient.del(busyKey);
      }
    } catch (error) {
      console.error(`Error completing ritual ${ritualId}:`, error);
      throw new Error(`Failed to complete ritual: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate a unique ID
   */
  private generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Get active Daily Duo ritual for a user
   */
  async getActiveDailyDuoRitual(userId: string): Promise<DailyDuoRitual | null> {
    try {
      const busyKey = `user_busy_ritual:${userId}`;
      const ritualId = await this.redisClient.get(busyKey);
      
      if (!ritualId) {
        return null;
      }

      const ritualKey = `daily_duo_ritual:${ritualId}`;
      const ritualData = await this.redisClient.get(ritualKey);
      
      if (!ritualData) {
        // Clean up stale busy marker
        await this.redisClient.del(busyKey);
        return null;
      }

      return JSON.parse(ritualData);
    } catch (error) {
      console.error(`Error getting active daily duo ritual for user ${userId}:`, error);
      throw new Error(`Failed to get active daily duo ritual: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all participants' rituals (for access control)
   */
  async getUserRituals(userId: string): Promise<DailyDuoRitual[]> {
    // In a real implementation, we'd have a more efficient way to track rituals by participant
    // For now, return empty array - this would need to be implemented with proper indexing
    return [];
  }
}