import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexEventConsumer, IndexUpdateMessage } from '../../src/infrastructure/messaging/IndexEventConsumer';
import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { IndexingService } from '../../src/application/services/IndexingService';
import { SearchIndexEntity } from '../../src/domain/models/SearchIndex';

// Mock Kafka and related classes
jest.mock('kafkajs');

describe('IndexEventConsumer', () => {
  let indexEventConsumer: IndexEventConsumer;
  let mockKafka: jest.Mocked<Kafka>;
  let mockConsumer: jest.Mocked<Consumer>;
  let mockIndexingService: jest.Mocked<IndexingService>;

  beforeEach(() => {
    // Create mock instances
    mockIndexingService = new IndexingService() as jest.Mocked<IndexingService>;
    
    mockConsumer = {
      connect: jest.fn().mockResolvedValue(undefined),
      disconnect: jest.fn().mockResolvedValue(undefined),
      subscribe: jest.fn().mockResolvedValue(undefined),
      run: jest.fn().mockResolvedValue(undefined),
    } as any as jest.Mocked<Consumer>;

    mockKafka = new Kafka({ brokers: ['localhost:9092'] }) as jest.Mocked<Kafka>;
    
    // Mock Kafka constructor to return our mock consumer
    (Kafka as jest.MockedClass<typeof Kafka>).mockImplementation(() => {
      return {
        consumer: () => mockConsumer,
      } as any;
    });

    indexEventConsumer = new IndexEventConsumer(mockIndexingService);
  });

  it('should connect to Kafka', async () => {
    // Act
    await indexEventConsumer.connect();

    // Assert
    expect(mockConsumer.connect).toHaveBeenCalled();
    expect(mockConsumer.subscribe).toHaveBeenCalledTimes(5); // Number of topics
  });

  it('should disconnect from Kafka', async () => {
    // Arrange
    await indexEventConsumer.connect();

    // Act
    await indexEventConsumer.disconnect();

    // Assert
    expect(mockConsumer.disconnect).toHaveBeenCalled();
  });

  it('should start processing messages', async () => {
    // Act
    await indexEventConsumer.startProcessing();

    // Assert
    expect(mockConsumer.connect).toHaveBeenCalled();
    expect(mockConsumer.run).toHaveBeenCalled();
  });

  it('should handle content upsert message', async () => {
    // Arrange
    const message: IndexUpdateMessage = {
      id: 'test-id',
      canonicalId: 'canonical-test-id',
      type: 'posts',
      action: 'created',
      data: {
        text: 'Test content',
        privacyFlags: { searchVisibility: true },
        popularitySignals: { viewCount: 10, likeCount: 5, shareCount: 2 },
        ownerId: 'user-123',
      },
      timestamp: new Date().toISOString(),
    };

    mockIndexingService.indexContent = jest.fn().mockResolvedValue(undefined);

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.handleContentUpsert(message);

    // Assert
    expect(mockIndexingService.indexContent).toHaveBeenCalled();
  });

  it('should handle content delete message', async () => {
    // Arrange
    const message: IndexUpdateMessage = {
      id: 'test-id',
      canonicalId: 'canonical-test-id',
      type: 'posts',
      action: 'deleted',
      timestamp: new Date().toISOString(),
    };

    mockIndexingService.deleteContent = jest.fn().mockResolvedValue(undefined);

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.handleContentDelete(message);

    // Assert
    expect(mockIndexingService.deleteContent).toHaveBeenCalledWith('test-id', 'posts');
  });

  it('should handle user profile update message', async () => {
    // Arrange
    const message: IndexUpdateMessage = {
      id: 'user-123',
      canonicalId: 'user-123',
      type: 'user',
      action: 'updated',
      data: {
        displayName: 'John Doe',
      },
      timestamp: new Date().toISOString(),
    };

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.handleUserProfileUpdate(message);

    // Assert
    // Should log a message about considering reindexing user content
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('User profile updated'),
      expect.stringContaining('user-123')
    );
  });

  it('should handle product catalog update message', async () => {
    // Arrange
    const message: IndexUpdateMessage = {
      id: 'product-456',
      canonicalId: 'product-456',
      type: 'product',
      action: 'updated',
      data: {
        name: 'Test Product',
        price: 29.99,
      },
      timestamp: new Date().toISOString(),
    };

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.handleProductCatalogUpdate(message);

    // Assert
    expect(console.log).toHaveBeenCalledWith(
      expect.stringContaining('Product catalog updated'),
      expect.stringContaining('product-456')
    );
  });

  it('should handle unknown topic gracefully', async () => {
    // Arrange
    const payload: EachMessagePayload = {
      topic: 'unknown.topic',
      partition: 0,
      message: {
        key: Buffer.from('test-key'),
        value: Buffer.from(JSON.stringify({
          id: 'test-id',
          type: 'test',
          action: 'created',
        })),
      } as any,
    };

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.processMessage(payload);

    // Assert
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('Unknown topic'));
  });

  it('should handle malformed message gracefully', async () => {
    // Arrange
    const payload: EachMessagePayload = {
      topic: 'content.created',
      partition: 0,
      message: {
        key: Buffer.from('test-key'),
        value: Buffer.from('invalid-json'),
      } as any,
    };

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.processMessage(payload);

    // Assert
    expect(console.error).toHaveBeenCalledWith(
      expect.stringContaining('Failed to process message'),
      expect.any(Error)
    );
  });

  it('should handle missing message value gracefully', async () => {
    // Arrange
    const payload: EachMessagePayload = {
      topic: 'content.created',
      partition: 0,
      message: {
        key: Buffer.from('test-key'),
        value: null,
      } as any,
    };

    // Act
    // @ts-ignore - Accessing private method for testing
    await indexEventConsumer.processMessage(payload);

    // Assert
    // Should return early without processing
    expect(console.log).not.toHaveBeenCalled();
  });
});