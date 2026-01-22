import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexEventProducer, IndexEvent, BulkIndexEvent, ReindexEvent } from '../../src/infrastructure/messaging/IndexEventProducer';
import { Kafka, Producer } from 'kafkajs';

// Mock Kafka and Producer
jest.mock('kafkajs');

describe('IndexEventProducer', () => {
  let indexEventProducer: IndexEventProducer;
  let mockKafka: jest.Mocked<Kafka>;
  let mockProducer: jest.Mocked<Producer>;

  beforeEach(() => {
    // Create mock Kafka and Producer
    mockKafka = new Kafka({ brokers: ['localhost:9092'] }) as jest.Mocked<Kafka>;
    mockProducer = {
      connect: jest.fn().mockResolvedValue(undefined),
      disconnect: jest.fn().mockResolvedValue(undefined),
      send: jest.fn().mockResolvedValue(undefined),
    } as any as jest.Mocked<Producer>;

    // Mock Kafka constructor to return our mock producer
    (Kafka as jest.MockedClass<typeof Kafka>).mockImplementation(() => {
      return {
        producer: () => mockProducer,
      } as any;
    });

    indexEventProducer = new IndexEventProducer();
  });

  it('should send index event to Kafka', async () => {
    // Arrange
    const event: IndexEvent = {
      id: 'test-id',
      canonicalId: 'canonical-test-id',
      type: 'posts',
      action: 'indexed',
      timestamp: new Date(),
    };

    // Act
    await indexEventProducer.sendIndexEvent(event);

    // Assert
    expect(mockProducer.connect).toHaveBeenCalled();
    expect(mockProducer.send).toHaveBeenCalledWith({
      topic: 'search.index.updated',
      messages: [
        {
          key: 'test-id',
          value: expect.stringContaining('test-id'),
        },
      ],
    });
  });

  it('should send bulk index event to Kafka', async () => {
    // Arrange
    const event: BulkIndexEvent = {
      id: 'bulk-test-id',
      canonicalId: 'canonical-bulk-test-id',
      type: 'bulk',
      action: 'bulk_indexed',
      timestamp: new Date(),
      contentCount: 10,
    };

    // Act
    await indexEventProducer.sendBulkIndexEvent(event);

    // Assert
    expect(mockProducer.connect).toHaveBeenCalled();
    expect(mockProducer.send).toHaveBeenCalledWith({
      topic: 'search.index.bulk',
      messages: [
        {
          key: expect.stringContaining('bulk-'),
          value: expect.stringContaining('bulk_indexed'),
        },
      ],
    });
  });

  it('should send reindex event to Kafka', async () => {
    // Arrange
    const startTime = new Date(Date.now() - 1000);
    const endTime = new Date();
    
    const event: ReindexEvent = {
      id: 'reindex-test-id',
      canonicalId: 'canonical-reindex-test-id',
      type: 'reindex',
      action: 'reindexed',
      timestamp: new Date(),
      contentType: 'posts',
      startTime,
      endTime,
    };

    // Act
    await indexEventProducer.sendReindexEvent(event);

    // Assert
    expect(mockProducer.connect).toHaveBeenCalled();
    expect(mockProducer.send).toHaveBeenCalledWith({
      topic: 'search.index.reindex',
      messages: [
        {
          key: expect.stringContaining('reindex-posts-'),
          value: expect.stringContaining('reindexed'),
        },
      ],
    });
  });

  it('should handle different event types with correct topics', async () => {
    // Arrange
    const indexedEvent: IndexEvent = {
      id: 'test-id-1',
      canonicalId: 'canonical-test-id-1',
      type: 'posts',
      action: 'indexed',
      timestamp: new Date(),
    };

    const deletedEvent: IndexEvent = {
      id: 'test-id-2',
      canonicalId: 'canonical-test-id-2',
      type: 'posts',
      action: 'deleted',
      timestamp: new Date(),
    };

    // Act
    await indexEventProducer.sendIndexEvent(indexedEvent);
    await indexEventProducer.sendIndexEvent(deletedEvent);

    // Assert
    expect(mockProducer.send).toHaveBeenNthCalledWith(1, {
      topic: 'search.index.updated',
      messages: expect.any(Array),
    });
    
    expect(mockProducer.send).toHaveBeenNthCalledWith(2, {
      topic: 'search.index.deleted',
      messages: expect.any(Array),
    });
  });

  it('should handle connection errors gracefully', async () => {
    // Arrange
    const event: IndexEvent = {
      id: 'test-id',
      canonicalId: 'canonical-test-id',
      type: 'posts',
      action: 'indexed',
      timestamp: new Date(),
    };

    mockProducer.connect.mockRejectedValue(new Error('Connection failed'));

    // Act & Assert
    await expect(indexEventProducer.sendIndexEvent(event)).rejects.toThrow('Failed to send index event');
  });
});