import Redis from 'ioredis';
import { FeatureVector } from '@domain/models/Feature';
import { FeatureRepository } from '@domain/repositories/FeatureRepository';

export class RedisFeatureRepository implements FeatureRepository {
  private readonly FEATURE_VECTOR_PREFIX = 'feature_vector:';
  
  constructor(private redis: Redis) {}

  async saveFeatureVector(featureVector: FeatureVector): Promise<FeatureVector> {
    const key = this.getFeatureVectorKey(featureVector.userId);
    const value = JSON.stringify(featureVector);
    
    await this.redis.set(key, value, 'EX', 86400); // Expire after 24 hours
    
    return featureVector;
  }

  async getFeatureVector(userId: string): Promise<FeatureVector | null> {
    const key = this.getFeatureVectorKey(userId);
    const value = await this.redis.get(key);
    
    if (!value) {
      return null;
    }
    
    return JSON.parse(value);
  }

  async updateFeatureVector(userId: string, features: FeatureVector['features']): Promise<FeatureVector> {
    const existing = await this.getFeatureVector(userId);
    
    const featureVector: FeatureVector = {
      userId,
      features,
      createdAt: existing?.createdAt || new Date(),
      updatedAt: new Date()
    };
    
    return await this.saveFeatureVector(featureVector);
  }

  async deleteFeatureVector(userId: string): Promise<void> {
    const key = this.getFeatureVectorKey(userId);
    await this.redis.del(key);
  }

  private getFeatureVectorKey(userId: string): string {
    return `${this.FEATURE_VECTOR_PREFIX}${userId}`;
  }
}