import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TrendingRepository } from '@infrastructure/repositories/TrendingRepository';
import { TrendingTopic } from '@domain/models/TrendingTopic';

// Mock the Redis client
const mockRedisClient = {
  zadd: jest.fn(),
  zrevrange: jest.fn(),
  expire: jest.fn(),
  incrby: jest.fn()
};

// Mock the Redis module
jest.mock('@infrastructure/cache', () => ({
  getRedisClient: () => mockRedisClient
}));

describe('TrendingRepository', () => {
  let repository: TrendingRepository;

  beforeEach(() => {
    repository = new TrendingRepository();
    mockRedisClient.zadd.mockClear();
    mockRedisClient.zrevrange.mockClear();
    mockRedisClient.expire.mockClear();
    mockRedisClient.incrby.mockClear();
  });

  it('should add a trending topic', async () => {
    // Arrange
    const topic = new TrendingTopic('trending topic', 'posts', 0.95);
    mockRedisClient.zadd.mockResolvedValue(1);
    
    // Act
    await repository.addTrendingTopic(topic, 'global');
    
    // Assert
    expect(mockRedisClient.zadd).toHaveBeenCalled();
  });

  it('should get trending topics', async () => {
    // Arrange
    const mockTopics = [
      'trending topic|posts|0.95',
      'popular topic|videos|0.85'
    ];
    
    mockRedisClient.zrevrange.mockResolvedValue(mockTopics);
    
    // Act
    const topics = await repository.getTrendingTopics('global', undefined, undefined, 10);
    
    // Assert
    expect(topics).toHaveLength(2);
    expect(topics[0].text).toBe('trending topic');
    expect(topics[0].type).toBe('posts');
    expect(topics[0].score).toBe(0.95);
    expect(mockRedisClient.zrevrange).toHaveBeenCalled();
  });

  it('should increment topic score', async () => {
    // Arrange
    mockRedisClient.incrby.mockResolvedValue(1);
    
    // Act
    await repository.incrementTopicScore('global', 'trending topic', 1);
    
    // Assert
    expect(mockRedisClient.incrby).toHaveBeenCalled();
  });

  it('should set expiration for trending topics', async () => {
    // Arrange
    mockRedisClient.expire.mockResolvedValue(1);
    
    // Act
    await repository.setExpiration('trending:global', 3600);
    
    // Assert
    expect(mockRedisClient.expire).toHaveBeenCalledWith('trending:global', 3600);
  });
});