import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingService } from '../../src/application/services/IndexingService';
import { SearchIndexEntity } from '../../src/domain/models/SearchIndex';
import { Client } from '@elastic/elasticsearch';
import { Kafka } from 'kafkajs';
import { AiGatewayClient, ModerationResponse } from '../../src/infrastructure/clients/AiGatewayClient';

// Mock Elasticsearch client
jest.mock('@elastic/elasticsearch');

// Mock Kafka client
jest.mock('kafkajs');

// Mock AI Gateway client
jest.mock('../../src/infrastructure/clients/AiGatewayClient');

describe('IndexingService - Content Moderation', () => {
  let indexingService: IndexingService;
  let mockElasticsearch: jest.Mocked<Client>;
  let mockKafka: jest.Mocked<Kafka>;
  let mockAiGatewayClient: jest.Mocked<AiGatewayClient>;

  beforeEach(() => {
    // Create mock Elasticsearch client
    mockElasticsearch = new Client({ node: 'http://localhost:9200' }) as jest.Mocked<Client>;
    
    // Create mock Kafka client
    mockKafka = new Kafka({ brokers: ['localhost:9092'] }) as jest.Mocked<Kafka>;
    
    // Create mock AI Gateway client
    mockAiGatewayClient = new AiGatewayClient() as jest.Mocked<AiGatewayClient>;
    
    // Create service with mocks
    indexingService = new IndexingService();
  });

  it('should skip indexing inappropriate content', async () => {
    // Arrange
    const mockContent = SearchIndexEntity.create(
      'post-1',
      'posts',
      'This content contains inappropriate material',
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-123'
    );

    const mockModerationResponse: ModerationResponse = {
      score: 0.9, // High score indicates inappropriate content
      labels: ['inappropriate'],
      confidence: 0.95
    };

    // Mock AI Gateway moderation to flag content as inappropriate
    mockAiGatewayClient.moderateContent.mockResolvedValue(mockModerationResponse);
    
    // Mock Elasticsearch index (should not be called)
    mockElasticsearch.index = jest.fn().mockResolvedValue({});

    const request = {
      content: mockContent
    };

    // Act
    await indexingService.indexContent(request);

    // Assert
    expect(mockAiGatewayClient.moderateContent).toHaveBeenCalled();
    expect(mockElasticsearch.index).not.toHaveBeenCalled();
  });

  it('should index appropriate content', async () => {
    // Arrange
    const mockContent = SearchIndexEntity.create(
      'post-1',
      'posts',
      'This is appropriate content about technology',
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-123'
    );

    const mockModerationResponse: ModerationResponse = {
      score: 0.1, // Low score indicates appropriate content
      labels: ['safe'],
      confidence: 0.95
    };

    // Mock AI Gateway moderation to approve content
    mockAiGatewayClient.moderateContent.mockResolvedValue(mockModerationResponse);
    
    // Mock Elasticsearch index
    mockElasticsearch.index = jest.fn().mockResolvedValue({});

    const request = {
      content: mockContent
    };

    // Act
    await indexingService.indexContent(request);

    // Assert
    expect(mockAiGatewayClient.moderateContent).toHaveBeenCalled();
    expect(mockElasticsearch.index).toHaveBeenCalled();
  });

  it('should continue indexing if moderation fails', async () => {
    // Arrange
    const mockContent = SearchIndexEntity.create(
      'post-1',
      'posts',
      'This content should still be indexed despite moderation failure',
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-123'
    );

    // Mock AI Gateway moderation to fail
    mockAiGatewayClient.moderateContent.mockRejectedValue(new Error('AI Gateway unavailable'));
    
    // Mock Elasticsearch index
    mockElasticsearch.index = jest.fn().mockResolvedValue({});

    const request = {
      content: mockContent
    };

    // Act
    await indexingService.indexContent(request);

    // Assert
    expect(mockAiGatewayClient.moderateContent).toHaveBeenCalled();
    expect(mockElasticsearch.index).toHaveBeenCalled();
  });

  it('should skip moderation for content without text', async () => {
    // Arrange
    const mockContent = SearchIndexEntity.create(
      'post-1',
      'posts',
      '', // Empty text
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-123'
    );

    const request = {
      content: mockContent
    };

    // Mock Elasticsearch index
    mockElasticsearch.index = jest.fn().mockResolvedValue({});

    // Act
    await indexingService.indexContent(request);

    // Assert
    expect(mockAiGatewayClient.moderateContent).not.toHaveBeenCalled();
    expect(mockElasticsearch.index).toHaveBeenCalled();
  });
});