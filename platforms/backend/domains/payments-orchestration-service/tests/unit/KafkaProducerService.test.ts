import { KafkaProducerService, PaymentEventMessage } from '../../src/infrastructure/services/KafkaProducerService';

// Mock the Kafka client
jest.mock('kafkajs', () => {
  const mockProducer = {
    connect: jest.fn(),
    send: jest.fn(),
    disconnect: jest.fn(),
  };

  const mockKafka = {
    producer: jest.fn(() => mockProducer),
  };

  return {
    Kafka: jest.fn(() => mockKafka),
  };
});

describe('KafkaProducerService', () => {
  let kafkaProducerService: KafkaProducerService;
  let mockProducer: any;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of KafkaProducerService
    kafkaProducerService = new KafkaProducerService();
    
    // Get the mock producer instance
    mockProducer = (kafkaProducerService as any).producer;
  });

  describe('initialize', () => {
    it('should connect the Kafka producer', async () => {
      await kafkaProducerService.initialize();

      expect(mockProducer.connect).toHaveBeenCalled();
      expect((kafkaProducerService as any).isInitialized).toBe(true);
    });

    it('should not reconnect if already initialized', async () => {
      // Initialize first
      await kafkaProducerService.initialize();
      
      // Reset mock to clear previous calls
      mockProducer.connect.mockClear();
      
      // Initialize again
      await kafkaProducerService.initialize();

      expect(mockProducer.connect).not.toHaveBeenCalled();
    });
  });

  describe('sendPaymentEvent', () => {
    const testMessage: PaymentEventMessage = {
      eventType: 'payment_intent.created',
      timestamp: new Date(),
      data: { id: 'test-id', amount: 1000 },
      metadata: { service: 'test' }
    };

    it('should send a payment event to Kafka', async () => {
      // Initialize the producer first
      await kafkaProducerService.initialize();
      
      mockProducer.send.mockResolvedValueOnce({});

      await kafkaProducerService.sendPaymentEvent('test-topic', testMessage, 'test-key');

      expect(mockProducer.send).toHaveBeenCalledWith({
        topic: 'test-topic',
        messages: [{
          key: 'test-key',
          value: JSON.stringify(testMessage),
          timestamp: testMessage.timestamp.getTime().toString()
        }]
      });
    });

    it('should throw an error if not initialized', async () => {
      await expect(kafkaProducerService.sendPaymentEvent('test-topic', testMessage, 'test-key'))
        .rejects.toThrow('Kafka producer is not initialized. Call initialize() first.');
    });

    it('should handle send errors', async () => {
      await kafkaProducerService.initialize();
      
      const error = new Error('Kafka send error');
      mockProducer.send.mockRejectedValueOnce(error);

      await expect(kafkaProducerService.sendPaymentEvent('test-topic', testMessage, 'test-key'))
        .rejects.toThrow(error);
    });
  });

  describe('sendPaymentEventsBatch', () => {
    const testMessages: PaymentEventMessage[] = [
      {
        eventType: 'payment_intent.created',
        timestamp: new Date(),
        data: { id: 'test-id-1', amount: 1000 },
        metadata: { service: 'test' }
      },
      {
        eventType: 'payment_intent.captured',
        timestamp: new Date(),
        data: { id: 'test-id-2', amount: 2000 },
        metadata: { service: 'test' }
      }
    ];

    it('should send a batch of payment events to Kafka', async () => {
      await kafkaProducerService.initialize();
      
      mockProducer.send.mockResolvedValueOnce({});

      await kafkaProducerService.sendPaymentEventsBatch('test-topic', testMessages, 'test-key');

      expect(mockProducer.send).toHaveBeenCalledWith({
        topic: 'test-topic',
        messages: [
          {
            key: 'test-key',
            value: JSON.stringify(testMessages[0]),
            timestamp: testMessages[0].timestamp.getTime().toString()
          },
          {
            key: 'test-key',
            value: JSON.stringify(testMessages[1]),
            timestamp: testMessages[1].timestamp.getTime().toString()
          }
        ]
      });
    });

    it('should throw an error if not initialized', async () => {
      await expect(kafkaProducerService.sendPaymentEventsBatch('test-topic', testMessages, 'test-key'))
        .rejects.toThrow('Kafka producer is not initialized. Call initialize() first.');
    });

    it('should handle batch send errors', async () => {
      await kafkaProducerService.initialize();
      
      const error = new Error('Kafka batch send error');
      mockProducer.send.mockRejectedValueOnce(error);

      await expect(kafkaProducerService.sendPaymentEventsBatch('test-topic', testMessages, 'test-key'))
        .rejects.toThrow(error);
    });
  });

  describe('disconnect', () => {
    it('should disconnect the Kafka producer', async () => {
      await kafkaProducerService.initialize();
      
      mockProducer.disconnect.mockResolvedValueOnce({});

      await kafkaProducerService.disconnect();

      expect(mockProducer.disconnect).toHaveBeenCalled();
      expect((kafkaProducerService as any).isInitialized).toBe(false);
    });

    it('should not disconnect if not initialized', async () => {
      await kafkaProducerService.disconnect();

      expect(mockProducer.disconnect).not.toHaveBeenCalled();
    });

    it('should handle disconnect errors', async () => {
      await kafkaProducerService.initialize();
      
      const error = new Error('Kafka disconnect error');
      mockProducer.disconnect.mockRejectedValueOnce(error);

      await expect(kafkaProducerService.disconnect())
        .rejects.toThrow(error);
    });
  });
});