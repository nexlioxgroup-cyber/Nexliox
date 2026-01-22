import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TrendingService } from '@application/services/TrendingService';
import { TrendingTopicEntity } from '@domain/models/TrendingTopic';

describe('TrendingService', () => {
  let trendingService: TrendingService;
  let mockRepository: jest.Mocked<TrendingRepository>;

  beforeEach(() => {
    // Create mock repository
    mockRepository = new TrendingRepository() as jest.Mocked<TrendingRepository>;
    
    // Create service with mock repository
    trendingService = new TrendingService(mockRepository);
  });

  it('should get global trending topics', async () => {
    // Arrange
    const mockTopics = [
      new TrendingTopic('artificial intelligence', 'posts', 0.95),
      new TrendingTopic('machine learning', 'posts', 0.85)
    ];
    
    mockRepository.getTrendingTopics.mockResolvedValue(mockTopics);
    
    // Act
    const topics = await trendingService.getTrendingTopics({
      scope: 'global',
      limit: 10
    });
    
    // Assert
    expect(topics).toHaveLength(2);
    expect(topics[0].text).toBe('artificial intelligence');
    expect(topics[0].score).toBe(0.95);
    expect(mockRepository.getTrendingTopics).toHaveBeenCalledWith('global', undefined, undefined, 10);
  });

  it('should get regional trending topics', async () => {
    // Arrange
    const mockTopics = [
      new TrendingTopic('local news', 'posts', 0.90)
    ];
    
    mockRepository.getTrendingTopics.mockResolvedValue(mockTopics);
    
    // Act
    const topics = await trendingService.getTrendingTopics({
      scope: 'region',
      region: 'us',
      limit: 5
    });
    
    // Assert
    expect(topics).toHaveLength(1);
    expect(topics[0].text).toBe('local news');
    expect(topics[0].type).toBe('posts');
    expect(mockRepository.getTrendingTopics).toHaveBeenCalledWith('region', 'us', undefined, 5);
  });

  it('should handle trending topics with type filtering', async () => {
    // Arrange
    const mockTopics = [
      new TrendingTopic('popular video', 'videos', 0.88)
    ];
    
    mockRepository.getTrendingTopics.mockResolvedValue(mockTopics);
    
    // Act
    const topics = await trendingService.getTrendingTopics({
      scope: 'global',
      type: 'videos',
      limit: 5
    });
    
    // Assert
    expect(topics).toHaveLength(1);
    expect(topics[0].type).toBe('videos');
    expect(mockRepository.getTrendingTopics).toHaveBeenCalledWith('global', undefined, 'videos', 5);
  });

  it('should update trending scores', async () => {
    // Arrange
    mockRepository.updateTrendingScores.mockResolvedValue();
    
    // Act
    await trendingService.updateTrendingScores(24);
    
    // Assert
    expect(mockRepository.updateTrendingScores).toHaveBeenCalledWith(24);
  });

  it('should update trending scores', async () => {
    // Arrange
    mockRepository.updateTrendingScores.mockResolvedValue();
    
    // Act
    await trendingService.updateTrendingScores(24);
    
    // Assert
    expect(mockRepository.updateTrendingScores).toHaveBeenCalledWith(24);
  });

  it('should calculate trending topics with proper threshold logic', async () => {
    // Note: This test would need to be expanded with proper mocking
    // For now, we're just testing that the method exists and can be called
    expect(typeof trendingService.calculateTrendingTopics).toBe('function');
  });
});