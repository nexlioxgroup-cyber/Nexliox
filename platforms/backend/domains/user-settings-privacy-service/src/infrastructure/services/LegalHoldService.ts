import { RedisClient } from '../redis-client';

export class LegalHoldService {
  constructor(private readonly redisClient: RedisClient) {}

  async hasLegalHold(userId: string): Promise<boolean> {
    try {
      const key = `legal_hold:${userId}`;
      return await this.redisClient.exists(key);
    } catch (err) {
      console.warn('LegalHoldService check failed for', userId, err);
      return false;
    }
  }
}

export const createLegalHoldService = (redisClient: RedisClient) => new LegalHoldService(redisClient);
