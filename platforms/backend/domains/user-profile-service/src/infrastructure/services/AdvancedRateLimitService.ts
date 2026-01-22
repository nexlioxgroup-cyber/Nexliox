import { RateLimitService } from '../../application/services/RateLimitService';
import { createClient, RedisClientType } from 'redis';
import { ProfileRepository } from '../../domain/repositories/ProfileRepository';
import { KYCLevel } from '../../domain/models/KYCRequest';

export class AdvancedRateLimitService implements RateLimitService {
  private redisClient: RedisClientType;
  private profileRepository: ProfileRepository;
  
  // Rate limits configuration
  private readonly RATE_LIMITS = {
    PROFILE_EDITS: {
      [KYCLevel.LEVEL_1]: 10,  // 10 edits per day for basic users
      [KYCLevel.LEVEL_2]: 60,  // 60 edits per day for verified users
      [KYCLevel.LEVEL_3]: 120  // 120 edits per day for premium users
    },
    FOLLOWS: {
      [KYCLevel.LEVEL_1]: 50,  // 50 follows per day for basic users
      [KYCLevel.LEVEL_2]: 200, // 200 follows per day for verified users
      [KYCLevel.LEVEL_3]: 500  // 500 follows per day for premium users
    },
    MESSAGES: {
      [KYCLevel.LEVEL_1]: 100, // 100 messages per day for basic users
      [KYCLevel.LEVEL_2]: 500, // 500 messages per day for verified users
      [KYCLevel.LEVEL_3]: 1000 // 1000 messages per day for premium users
    }
  };
  
  private readonly TIME_WINDOW = 24 * 60 * 60; // 24 hours in seconds

  constructor(redisUrl: string, profileRepository: ProfileRepository) {
    this.redisClient = createClient({ url: redisUrl });
    this.profileRepository = profileRepository;
    this.redisClient.connect().catch(console.error);
  }

  /**
   * Get the user's verification level to determine appropriate rate limits
   */
  private async getUserVerificationLevel(userId: string): Promise<KYCLevel> {
    try {
      // Get all KYC requests for the user
      const kycRequests = await this.profileRepository.findKYCRequestsByUserId(userId);
      
      // Find the highest verified level
      let highestLevel = KYCLevel.LEVEL_1;
      
      for (const request of kycRequests) {
        if (request.status === 'verified') {
          switch (request.kycLevel) {
            case KYCLevel.LEVEL_3:
              return KYCLevel.LEVEL_3;
            case KYCLevel.LEVEL_2:
              highestLevel = KYCLevel.LEVEL_2;
              break;
            case KYCLevel.LEVEL_1:
              // Keep current highestLevel
              break;
          }
        }
      }
      
      return highestLevel;
    } catch (error) {
      // If there's an error fetching KYC requests, return basic level
      return KYCLevel.LEVEL_1;
    }
  }

  async canEditProfile(userId: string, isVerified: boolean): Promise<boolean> {
    const userLevel = await this.getUserVerificationLevel(userId);
    const limit = this.RATE_LIMITS.PROFILE_EDITS[userLevel];
    const key = `profile_edits:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  async canFollowUser(userId: string): Promise<boolean> {
    const userLevel = await this.getUserVerificationLevel(userId);
    const limit = this.RATE_LIMITS.FOLLOWS[userLevel];
    const key = `follows:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  async recordProfileEdit(userId: string): Promise<void> {
    const key = `profile_edits:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first edit, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async recordFollow(userId: string): Promise<void> {
    const key = `follows:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first follow, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async getEditsRemaining(userId: string, isVerified: boolean): Promise<number> {
    const userLevel = await this.getUserVerificationLevel(userId);
    const limit = this.RATE_LIMITS.PROFILE_EDITS[userLevel];
    const key = `profile_edits:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }

  async getFollowsRemaining(userId: string): Promise<number> {
    const userLevel = await this.getUserVerificationLevel(userId);
    const limit = this.RATE_LIMITS.FOLLOWS[userLevel];
    const key = `follows:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }

  /**
   * Check if user can send a message
   */
  async canSendMessage(userId: string): Promise<boolean> {
    const userLevel = await this.getUserVerificationLevel(userId);
    const limit = this.RATE_LIMITS.MESSAGES[userLevel];
    const key = `messages:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return count < limit;
  }

  /**
   * Record a message send action
   */
  async recordMessageSend(userId: string): Promise<void> {
    const key = `messages:${userId}`;
    
    // Increment the counter
    const currentCount = await this.redisClient.incr(key);
    
    // If this is the first message, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  /**
   * Get messages remaining for user
   */
  async getMessagesRemaining(userId: string): Promise<number> {
    const userLevel = await this.getUserVerificationLevel(userId);
    const limit = this.RATE_LIMITS.MESSAGES[userLevel];
    const key = `messages:${userId}`;
    
    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;
    
    return Math.max(0, limit - count);
  }

  /**
   * Reset all rate limits for a user (e.g., after verification upgrade)
   */
  async resetUserRateLimits(userId: string): Promise<void> {
    const keys = [
      `profile_edits:${userId}`,
      `follows:${userId}`,
      `messages:${userId}`
    ];
    
    for (const key of keys) {
      await this.redisClient.del(key);
    }
  }

  /**
   * Get all rate limit information for a user
   */
  async getUserRateLimits(userId: string): Promise<{
    profileEdits: { used: number; limit: number; remaining: number };
    follows: { used: number; limit: number; remaining: number };
    messages: { used: number; limit: number; remaining: number };
  }> {
    const userLevel = await this.getUserVerificationLevel(userId);
    
    // Get profile edits info
    const profileEditsKey = `profile_edits:${userId}`;
    const profileEditsCount = await this.redisClient.get(profileEditsKey);
    const profileEditsUsed = profileEditsCount ? parseInt(profileEditsCount, 10) : 0;
    const profileEditsLimit = this.RATE_LIMITS.PROFILE_EDITS[userLevel];
    const profileEditsRemaining = Math.max(0, profileEditsLimit - profileEditsUsed);
    
    // Get follows info
    const followsKey = `follows:${userId}`;
    const followsCount = await this.redisClient.get(followsKey);
    const followsUsed = followsCount ? parseInt(followsCount, 10) : 0;
    const followsLimit = this.RATE_LIMITS.FOLLOWS[userLevel];
    const followsRemaining = Math.max(0, followsLimit - followsUsed);
    
    // Get messages info
    const messagesKey = `messages:${userId}`;
    const messagesCount = await this.redisClient.get(messagesKey);
    const messagesUsed = messagesCount ? parseInt(messagesCount, 10) : 0;
    const messagesLimit = this.RATE_LIMITS.MESSAGES[userLevel];
    const messagesRemaining = Math.max(0, messagesLimit - messagesUsed);
    
    return {
      profileEdits: {
        used: profileEditsUsed,
        limit: profileEditsLimit,
        remaining: profileEditsRemaining
      },
      follows: {
        used: followsUsed,
        limit: followsLimit,
        remaining: followsRemaining
      },
      messages: {
        used: messagesUsed,
        limit: messagesLimit,
        remaining: messagesRemaining
      }
    };
  }
}