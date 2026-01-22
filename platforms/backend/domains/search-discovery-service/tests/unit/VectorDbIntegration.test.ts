import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingService } from '../../src/application/services/IndexingService';
import { SearchIndexEntity } from '../../src/domain/models/SearchIndex';
import { AiGatewayClient } from '../../src/infrastructure/clients/AiGatewayClient';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { IndexEventProducer } from '../../src/infrastructure/messaging/IndexEventProducer';
import { Client } from '@elastic/elasticsearch';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('../../src/infrastructure/clients/AiGatewayClient');
jest.mock('../../src/infrastructure/vectordb/VectorDbClient');
jest.mock('../../src/infrastructure/messaging/IndexEventProducer');

describe('VectorDbIntegration', () => {
  let indexingService: IndexingService;
  let mockAiGatewayClient: jest.Mocked<AiGatewayClient>;
  let mockVectorDbClient: jest.Mocked<VectorDbClient>;
  let mockIndexEventProducer: jest.Mocked<IndexEventProducer>;
  let mockElasticsearch: jest.Mocked<Client>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockAiGatewayClient = new AiGatewayClient() as jest.Mocked<AiGatewayClient>;
    mockVectorDbClient = new VectorDbClient() as jest.Mocked<VectorDbClient>;
    mockIndexEventProducer = new IndexEventProducer() as jest.Mocked<IndexEventProducer>;
    mockElasticsearch = new Client({}) as jest.Mocked<Client>;

    // Mock the constructors to return our mocks
    (AiGatewayClient as jest.Mock).mockImplementation(() => mockAiGatewayClient);
    (VectorDbClient as jest.Mock).mockImplementation(() => mockVectorDbClient);
    (IndexEventProducer as jest.Mock).mockImplementation(() => mockIndexEventProducer);
    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);

    // Create the indexing service
    indexingService = new IndexingService();
  });

  it('should store embeddings in Vector DB when indexing content with text', async () => {
    // Arrange
    const searchIndex = SearchIndexEntity.create(
      'content-123',
      'posts',
      'This is a test post content',
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-456',
      { category: 'test' }
    );

    const mockEmbeddingResponse = {
      vectorRef: 'vector-ref-123',
      vectorMeta: { dimensions: 768 }
    };

    mockAiGatewayClient.generateEmbeddings.mockResolvedValue(mockEmbeddingResponse);
    mockVectorDbClient.upsert.mockResolvedValue(undefined);
    mockElasticsearch.index.mockResolvedValue({} as any);
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.indexContent({
      content: searchIndex
    });

    // Assert
    expect(mockAiGatewayClient.generateEmbeddings).toHaveBeenCalled();
    expect(mockVectorDbClient.upsert).toHaveBeenCalled();
    expect(mockElasticsearch.index).toHaveBeenCalled();
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });

  it('should store embeddings in Vector DB during bulk indexing', async () => {
    // Arrange
    const searchIndex1 = SearchIndexEntity.create(
      'content-123',
      'posts',
      'This is a test post content',
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-456',
      { category: 'test' }
    );

    const searchIndex2 = SearchIndexEntity.create(
      'content-456',
      'posts',
      'This is another test post content',
      undefined,
      { searchVisibility: true },
      { viewCount: 15, likeCount: 8, shareCount: 3 },
      'user-789',
      { category: 'test' }
    );

    const mockEmbeddingResponse1 = {
      vectorRef: 'vector-ref-123',
      vectorMeta: { dimensions: 768 }
    };

    const mockEmbeddingResponse2 = {
      vectorRef: 'vector-ref-456',
      vectorMeta: { dimensions: 768 }
    };

    mockAiGatewayClient.generateEmbeddings
      .mockResolvedValueOnce(mockEmbeddingResponse1)
      .mockResolvedValueOnce(mockEmbeddingResponse2);
    
    mockVectorDbClient.upsertBatch.mockResolvedValue(undefined);
    mockElasticsearch.bulk.mockResolvedValue({} as any);
    mockIndexEventProducer.sendBulkIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.bulkIndex({
      contents: [searchIndex1, searchIndex2]
    });

    // Assert
    expect(mockAiGatewayClient.generateEmbeddings).toHaveBeenCalledTimes(2);
    expect(mockVectorDbClient.upsertBatch).toHaveBeenCalled();
    expect(mockElasticsearch.bulk).toHaveBeenCalled();
    expect(mockIndexEventProducer.sendBulkIndexEvent).toHaveBeenCalled();
  });

  it('should continue indexing even if Vector DB storage fails', async () => {
    // Arrange
    const searchIndex = SearchIndexEntity.create(
      'content-123',
      'posts',
      'This is a test post content',
      undefined,
      { searchVisibility: true },
      { viewCount: 10, likeCount: 5, shareCount: 2 },
      'user-456',
      { category: 'test' }
    );

    const mockEmbeddingResponse = {
      vectorRef: 'vector-ref-123',
      vectorMeta: { dimensions: 768 }
    };

    mockAiGatewayClient.generateEmbeddings.mockResolvedValue(mockEmbeddingResponse);
    mockVectorDbClient.upsert.mockRejectedValue(new Error('Vector DB connection failed'));
    mockElasticsearch.index.mockResolvedValue({} as any);
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await expect(indexingService.indexContent({
      content: searchIndex
    })).resolves.not.toThrow();

    // Assert
    expect(mockAiGatewayClient.generateEmbeddings).toHaveBeenCalled();
    expect(mockVectorDbClient.upsert).toHaveBeenCalled();
    expect(mockElasticsearch.index).toHaveBeenCalled();
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });
});