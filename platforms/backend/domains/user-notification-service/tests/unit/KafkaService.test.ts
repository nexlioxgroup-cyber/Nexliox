import { KafkaService } from '../../src/infrastructure/services/KafkaService';
import { Notification, NotificationType, NotificationStatus } from '../../src/domain/models/Notification';

// Mock the kafkajs module
jest.mock('kafkajs', () => {
  return {
    Kafka: jest.fn().mockImplementation(() => {
      return {
        producer: jest.fn().mockReturnValue({
          connect: jest.fn(),
          disconnect: jest.fn(),
          send: jest.fn()
        }),
        consumer: jest.fn().mockReturnValue({
          connect: jest.fn(),
          disconnect: jest.fn(),
          subscribe: jest.fn(),
          run: jest.fn()
        })
      };
    })
  };
});

describe('KafkaService', () => {
  let kafkaService: KafkaService;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of KafkaService
    kafkaService = new KafkaService();
  });

  describe('constructor', () => {
    it('should initialize Kafka client successfully', () => {
      // The constructor should not throw an error
      expect(kafkaService).toBeDefined();
    });

    it('should handle Kafka initialization errors gracefully', () => {
      // Mock process.env to cause an error
      const originalKafkaBrokers = process.env.KAFKA_BROKERS;
      process.env.KAFKA_BROKERS = 'invalid-broker-url';
      
      // Create a new instance which should handle the error gracefully
      const kafkaServiceWithError = new KafkaService();
      
      // Restore the original value
      process.env.KAFKA_BROKERS = originalKafkaBrokers;
      
      // The service should still be created
      expect(kafkaServiceWithError).toBeDefined();
    });
  });

  describe('connect', () => {
    it('should connect producer and consumer successfully', async () => {
      await expect(kafkaService.connect()).resolves.not.toThrowError();
    });

    it('should handle connection errors gracefully', async () => {
      // Mock the connect methods to throw an error
      const mockProducer = {
        connect: jest.fn().mockRejectedValueOnce(new Error('Connection failed')),
        disconnect: jest.fn(),
        send: jest.fn()
      };
      const mockConsumer = {
        connect: jest.fn().mockRejectedValueOnce(new Error('Connection failed')),
        disconnect: jest.fn(),
        subscribe: jest.fn(),
        run: jest.fn()
      };
      
      // Override the service's producer and consumer
      (kafkaService as any).producer = mockProducer;
      (kafkaService as any).consumer = mockConsumer;
      
      await expect(kafkaService.connect()).rejects.toThrow('Connection failed');
    });
  });

  describe('disconnect', () => {
    it('should disconnect producer and consumer successfully', async () => {
      // First connect
      await kafkaService.connect();
      
      // Then disconnect
      await expect(kafkaService.disconnect()).resolves.not.toThrowError();
    });

    it('should handle disconnection errors gracefully', async () => {
      // Mock the disconnect methods to throw an error
      const mockProducer = {
        connect: jest.fn(),
        disconnect: jest.fn().mockRejectedValueOnce(new Error('Disconnection failed')),
        send: jest.fn()
      };
      const mockConsumer = {
        connect: jest.fn(),
        disconnect: jest.fn().mockRejectedValueOnce(new Error('Disconnection failed')),
        subscribe: jest.fn(),
        run: jest.fn()
      };
      
      // Override the service's producer and consumer
      (kafkaService as any).producer = mockProducer;
      (kafkaService as any).consumer = mockConsumer;
      
      await kafkaService.connect();
      await expect(kafkaService.disconnect()).resolves.not.toThrowError();
    });
  });

  describe('sendNotificationEvent', () => {
    it('should send notification event successfully', async () => {
      const notification: Notification = {
        id: 'notification-123',
        userId: 'user-123',
        type: NotificationType.EMAIL as NotificationType,
        title: 'Test Notification',
        content: 'This is a test notification',
        status: NotificationStatus.PENDING as NotificationStatus,
        priority: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      await kafkaService.connect();
      await expect(kafkaService.sendNotificationEvent(notification)).resolves.not.toThrowError();
    });

    it('should handle send errors gracefully', async () => {
      const notification: Notification = {
        id: 'notification-123',
        userId: 'user-123',
        type: NotificationType.EMAIL as NotificationType,
        title: 'Test Notification',
        content: 'This is a test notification',
        status: NotificationStatus.PENDING as NotificationStatus,
        priority: 0,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock the send method to throw an error
      const mockProducer = {
        connect: jest.fn(),
        disconnect: jest.fn(),
        send: jest.fn().mockRejectedValueOnce(new Error('Send failed'))
      };
      const mockConsumer = {
        connect: jest.fn(),
        disconnect: jest.fn(),
        subscribe: jest.fn(),
        run: jest.fn()
      };
      
      // Override the service's producer and consumer
      (kafkaService as any).producer = mockProducer;
      (kafkaService as any).consumer = mockConsumer;
      
      await kafkaService.connect();
      await expect(kafkaService.sendNotificationEvent(notification)).rejects.toThrow('Send failed');
    });
  });

  describe('sendUserActivityEvent', () => {
    it('should send user activity event successfully', async () => {
      const userId = 'user-123';
      const activity = 'login';
      const metadata = { ip: '127.0.0.1' };

      await kafkaService.connect();
      await expect(kafkaService.sendUserActivityEvent(userId, activity, metadata)).resolves.not.toThrowError();
    });

    it('should handle send errors gracefully', async () => {
      const userId = 'user-123';
      const activity = 'login';

      // Mock the send method to throw an error
      const mockProducer = {
        connect: jest.fn(),
        disconnect: jest.fn(),
        send: jest.fn().mockRejectedValueOnce(new Error('Send failed'))
      };
      const mockConsumer = {
        connect: jest.fn(),
        disconnect: jest.fn(),
        subscribe: jest.fn(),
        run: jest.fn()
      };
      
      // Override the service's producer and consumer
      (kafkaService as any).producer = mockProducer;
      (kafkaService as any).consumer = mockConsumer;
      
      await kafkaService.connect();
      await expect(kafkaService.sendUserActivityEvent(userId, activity)).rejects.toThrow('Send failed');
    });
  });

  describe('consumeNotificationEvents', () => {
    it('should start consuming notification events successfully', async () => {
      const handler = jest.fn();
      
      await kafkaService.connect();
      await expect(kafkaService.consumeNotificationEvents(handler)).resolves.not.toThrowError();
    });

    it('should handle consumption errors gracefully', async () => {
      const handler = jest.fn();
      
      // Mock the subscribe method to throw an error
      const mockProducer = {
        connect: jest.fn(),
        disconnect: jest.fn(),
        send: jest.fn()
      };
      const mockConsumer = {
        connect: jest.fn(),
        disconnect: jest.fn(),
        subscribe: jest.fn().mockRejectedValueOnce(new Error('Subscribe failed')),
        run: jest.fn()
      };
      
      // Override the service's producer and consumer
      (kafkaService as any).producer = mockProducer;
      (kafkaService as any).consumer = mockConsumer;
      
      await kafkaService.connect();
      await expect(kafkaService.consumeNotificationEvents(handler)).rejects.toThrow('Subscribe failed');
    });
  });
});