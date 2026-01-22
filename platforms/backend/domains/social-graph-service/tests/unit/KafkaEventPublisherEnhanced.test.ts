import { KafkaEventPublisher, SocialGraphEvent } from '../../src/infrastructure/eventbus/KafkaEventPublisher';

// Mock Kafka client
const mockKafka = {
  producer: jest.fn().mockReturnThis(),
  connect: jest.fn(),
  disconnect: jest.fn(),
  send: jest.fn()
};

describe('KafkaEventPublisher Enhanced', () => {
  let kafkaEventPublisher: KafkaEventPublisher;
  const topic = 'social-graph-events';

  beforeEach(() => {
    kafkaEventPublisher = new KafkaEventPublisher(mockKafka as any, topic);
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('publishEvent', () => {
    it('should publish counter_updated events', async () => {
      const event: SocialGraphEvent = {
        eventType: 'counter_updated',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {
          action: 'follow',
          followersCount: 10,
          followingCount: 5
        }
      };
      
      // Mock producer connection
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishEvent(event);
      
      expect(mockKafka.connect).toHaveBeenCalled();
      expect(mockKafka.send).toHaveBeenCalledWith({
        topic,
        messages: [
          {
            key: `${event.fromUserId}-${event.toUserId}`,
            value: JSON.stringify(event),
            timestamp: event.timestamp.toString()
          }
        ]
      });
    });
  });
});