import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingService } from '../../src/application/services/IndexingService';
import { AiGatewayClient } from '../../src/infrastructure/clients/AiGatewayClient';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { IndexEventProducer } from '../../src/infrastructure/messaging/IndexEventProducer';
import { Client } from '@elastic/elasticsearch';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('../../src/infrastructure/clients/AiGatewayClient');
jest.mock('../../src/infrastructure/vectordb/VectorDbClient');
jest.mock('../../src/infrastructure/messaging/IndexEventProducer');

describe('DeletionPropagation', () => {
  let indexingService: IndexingService;
  let mockElasticsearch: jest.Mocked<Client>;
  let mockVectorDbClient: jest.Mocked<VectorDbClient>;
  let mockIndexEventProducer: jest.Mocked<IndexEventProducer>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockElasticsearch = new Client({}) as jest.Mocked<Client>;
    mockVectorDbClient = new VectorDbClient() as jest.Mocked<VectorDbClient>;
    mockIndexEventProducer = new IndexEventProducer() as jest.Mocked<IndexEventProducer>;

    // Mock the constructors to return our mocks
    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);
    (VectorDbClient as jest.Mock).mockImplementation(() => mockVectorDbClient);
    (IndexEventProducer as jest.Mock).mockImplementation(() => mockIndexEventProducer);

    // Create the indexing service
    indexingService = new IndexingService();
  });

  it('should delete content from Elasticsearch and Vector DB', async () => {
    // Arrange
    mockElasticsearch.delete.mockResolvedValue({} as any);
    mockVectorDbClient.delete.mockResolvedValue(undefined);
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.deleteContent('content-123', 'posts');

    // Assert
    expect(mockElasticsearch.delete).toHaveBeenCalledWith({
      index: 'posts_index',
      id: 'content-123',
    });
    expect(mockVectorDbClient.delete).toHaveBeenCalledWith('content-123');
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });

  it('should perform soft delete by updating privacy flags', async () => {
    // Arrange
    const mockGetResponse: any = {
      found: true,
      _source: {
        id: 'content-123',
        type: 'posts',
        text: 'Test content',
        privacyFlags: {
          searchVisibility: true,
        },
        timestamps: {},
      },
    };

    mockElasticsearch.get.mockResolvedValue(mockGetResponse);
    mockElasticsearch.index.mockResolvedValue({} as any);
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.softDeleteContent('content-123', 'posts');

    // Assert
    expect(mockElasticsearch.get).toHaveBeenCalledWith({
      index: 'posts_index',
      id: 'content-123',
    });
    expect(mockElasticsearch.index).toHaveBeenCalled();
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });

  it('should perform hard delete through deleteContent method', async () => {
    // Arrange
    mockElasticsearch.delete.mockResolvedValue({} as any);
    mockVectorDbClient.delete.mockResolvedValue(undefined);
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.hardDeleteContent('content-123', 'posts');

    // Assert
    expect(mockElasticsearch.delete).toHaveBeenCalledWith({
      index: 'posts_index',
      id: 'content-123',
    });
    expect(mockVectorDbClient.delete).toHaveBeenCalledWith('content-123');
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });

  it('should perform DSR-compliant deletion', async () => {
    // Arrange
    mockElasticsearch.delete.mockResolvedValue({} as any);
    mockVectorDbClient.delete.mockResolvedValue(undefined);
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.dsrCompliantDelete('content-123', 'posts', 'user-456');

    // Assert
    expect(mockElasticsearch.delete).toHaveBeenCalledWith({
      index: 'posts_index',
      id: 'content-123',
    });
    expect(mockVectorDbClient.delete).toHaveBeenCalledWith('content-123');
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });

  it('should perform batch deletion', async () => {
    // Arrange
    mockElasticsearch.bulk.mockResolvedValue({} as any);
    mockVectorDbClient.deleteBatch.mockResolvedValue(undefined);
    mockIndexEventProducer.sendBulkIndexEvent.mockResolvedValue(undefined);

    // Act
    await indexingService.batchDeleteContent(['content-123', 'content-456'], 'posts');

    // Assert
    expect(mockElasticsearch.bulk).toHaveBeenCalled();
    expect(mockVectorDbClient.deleteBatch).toHaveBeenCalledWith(['content-123', 'content-456']);
    expect(mockIndexEventProducer.sendBulkIndexEvent).toHaveBeenCalled();
  });

  it('should continue deletion even if Vector DB deletion fails', async () => {
    // Arrange
    mockElasticsearch.delete.mockResolvedValue({} as any);
    mockVectorDbClient.delete.mockRejectedValue(new Error('Vector DB error'));
    mockIndexEventProducer.sendIndexEvent.mockResolvedValue(undefined);

    // Act
    await expect(indexingService.deleteContent('content-123', 'posts')).resolves.not.toThrow();

    // Assert
    expect(mockElasticsearch.delete).toHaveBeenCalledWith({
      index: 'posts_index',
      id: 'content-123',
    });
    expect(mockVectorDbClient.delete).toHaveBeenCalledWith('content-123');
    expect(mockIndexEventProducer.sendIndexEvent).toHaveBeenCalled();
  });

  it('should handle soft delete when content is not found', async () => {
    // Arrange
    const mockGetResponse: any = {
      found: false,
    };

    mockElasticsearch.get.mockResolvedValue(mockGetResponse);

    // Act & Assert
    await expect(indexingService.softDeleteContent('content-123', 'posts')).rejects.toThrow('Content content-123 not found');
  });
});