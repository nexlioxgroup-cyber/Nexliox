import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { TrendingController } from '@presentation/controllers/TrendingController';
import { TrendingService } from '@application/services/TrendingService';
import { TrendingTopic } from '@domain/models/TrendingTopic';

// Mock Fastify request and reply objects
const mockRequest = {
  query: {}
} as any;

const mockReply = {
  send: jest.fn(),
  status: jest.fn().mockReturnThis()
} as any;

// Mock the service
jest.mock('@application/services/TrendingService');

describe('TrendingController', () => {
  let trendingController: TrendingController;
  let mockService: jest.Mocked<TrendingService>;

  beforeEach(() => {
    // Create mock service
    mockService = new TrendingService() as jest.Mocked<TrendingService>;
    
    // Create controller with mock service
    trendingController = new TrendingController(mockService);
    
    // Clear mock calls
    mockReply.send.mockClear();
    mockReply.status.mockClear();
  });

  it('should handle trending request with global scope', async () => {
    // Arrange
    mockRequest.query = {
      scope: 'global',
      type: 'posts',
      limit: '10'
    };
    
    const mockTopics = [
      new TrendingTopic('artificial intelligence', 'posts', 0.95),
      new TrendingTopic('machine learning', 'posts', 0.85)
    ];
    
    mockService.getTrendingTopics.mockResolvedValue(mockTopics);
    
    // Act
    await trendingController.getTrending(mockRequest, mockReply);
    
    // Assert
    expect(mockService.getTrendingTopics).toHaveBeenCalledWith({
      scope: 'global',
      type: 'posts',
      limit: 10
    });
    expect(mockReply.send).toHaveBeenCalledWith(mockTopics);
  });

  it('should handle trending request with regional scope', async () => {
    // Arrange
    mockRequest.query = {
      scope: 'region',
      region: 'us',
      limit: '5'
    };
    
    const mockTopics = [
      new TrendingTopic('local news', 'posts', 0.90)
    ];
    
    mockService.getTrendingTopics.mockResolvedValue(mockTopics);
    
    // Act
    await trendingController.getTrending(mockRequest, mockReply);
    
    // Assert
    expect(mockService.getTrendingTopics).toHaveBeenCalledWith({
      scope: 'region',
      region: 'us',
      limit: 5
    });
    expect(mockReply.send).toHaveBeenCalledWith(mockTopics);
  });

  it('should handle missing scope parameter', async () => {
    // Arrange
    mockRequest.query = {
      type: 'posts',
      limit: '10'
    };
    
    // Act
    await trendingController.getTrending(mockRequest, mockReply);
    
    // Assert
    expect(mockReply.status).toHaveBeenCalledWith(400);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Query parameter "scope" is required' });
  });

  it('should handle default limit', async () => {
    // Arrange
    mockRequest.query = {
      scope: 'global',
      type: 'videos'
    };
    
    const mockTopics = [
      new TrendingTopic('popular video', 'videos', 0.88)
    ];
    
    mockService.getTrendingTopics.mockResolvedValue(mockTopics);
    
    // Act
    await trendingController.getTrending(mockRequest, mockReply);
    
    // Assert
    expect(mockService.getTrendingTopics).toHaveBeenCalledWith({
      scope: 'global',
      type: 'videos',
      limit: 10
    });
    expect(mockReply.send).toHaveBeenCalledWith(mockTopics);
  });

  it('should handle trending service error', async () => {
    // Arrange
    mockRequest.query = {
      scope: 'global',
      limit: '10'
    };
    
    mockService.getTrendingTopics.mockRejectedValue(new Error('Trending failed'));
    
    // Act
    await trendingController.getTrending(mockRequest, mockReply);
    
    // Assert
    expect(mockReply.status).toHaveBeenCalledWith(500);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Trending topics failed', details: 'Trending failed' });
  });
});