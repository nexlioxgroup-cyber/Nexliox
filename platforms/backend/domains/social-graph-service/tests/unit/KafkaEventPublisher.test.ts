import { KafkaEventPublisher, SocialGraphEvent } from '../../src/infrastructure/eventbus/KafkaEventPublisher';

// Mock Kafka
const mockProducer = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  send: jest.fn()
};

const mockKafka = {
  producer: jest.fn().mockReturnValue(mockProducer)
};

describe('KafkaEventPublisher', () => {
  let kafkaEventPublisher: KafkaEventPublisher;

  beforeEach(() => {
    kafkaEventPublisher = new KafkaEventPublisher(mockKafka as any, 'test-topic');
    jest.clearAllMocks();
  });

  describe('connect', () => {
    it('should connect the producer', async () => {
      await kafkaEventPublisher.connect();

      expect(mockProducer.connect).toHaveBeenCalled();
    });

    it('should not connect if already connected', async () => {
      // First connection
      await kafkaEventPublisher.connect();
      // Second connection
      await kafkaEventPublisher.connect();

      // Should only connect once
      expect(mockProducer.connect).toHaveBeenCalledTimes(1);
    });
  });

  describe('disconnect', () => {
    it('should disconnect the producer', async () => {
      await kafkaEventPublisher.connect();
      await kafkaEventPublisher.disconnect();

      expect(mockProducer.disconnect).toHaveBeenCalled();
    });

    it('should not disconnect if not connected', async () => {
      await kafkaEventPublisher.disconnect();

      expect(mockProducer.disconnect).not.toHaveBeenCalled();
    });
  });

  describe('publishEvent', () => {
    it('should publish an event to Kafka', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: { test: 'data' }
      };

      await kafkaEventPublisher.publishEvent(event);

      expect(mockProducer.send).toHaveBeenCalledWith({
        topic: 'social-feed-events',
        messages: [
          {
            key: 'user1-user2',
            value: JSON.stringify(event),
            timestamp: event.timestamp.toString()
          }
        ]
      });
    });

    it('should connect before publishing if not already connected', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now()
      };

      await kafkaEventPublisher.publishEvent(event);

      expect(mockProducer.connect).toHaveBeenCalled();
      expect(mockProducer.send).toHaveBeenCalled();
    });
  });
});