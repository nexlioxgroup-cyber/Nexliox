import { KafkaEventPublisher, SocialGraphEvent } from '../../src/infrastructure/eventbus/KafkaEventPublisher';

// Mock Kafka client
const mockKafka = {
  producer: jest.fn().mockReturnThis(),
  connect: jest.fn(),
  disconnect: jest.fn(),
  send: jest.fn()
};

describe('KafkaEventPublisher Comprehensive', () => {
  let kafkaEventPublisher: KafkaEventPublisher;
  const defaultTopic = 'social-graph-events';

  beforeEach(() => {
    kafkaEventPublisher = new KafkaEventPublisher(mockKafka as any, defaultTopic);
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with correct topics', () => {
      expect(kafkaEventPublisher).toBeDefined();
    });
  });

  describe('publishEvent', () => {
    it('should publish follow events to feed topic', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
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
        topic: 'social-feed-events',
        messages: [
          {
            key: `${event.fromUserId}-${event.toUserId}`,
            value: JSON.stringify(event),
            timestamp: event.timestamp.toString()
          }
        ]
      });
    });

    it('should publish block events to feed topic', async () => {
      const event: SocialGraphEvent = {
        eventType: 'block',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };
      
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishEvent(event);
      
      expect(mockKafka.send).toHaveBeenCalledWith({
        topic: 'social-feed-events',
        messages: [
          {
            key: `${event.fromUserId}-${event.toUserId}`,
            value: JSON.stringify(event),
            timestamp: event.timestamp.toString()
          }
        ]
      });
    });

    it('should publish follow_request_accepted events to recommendation topic', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow_request_accepted',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {
          requestId: 'request123'
        }
      };
      
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishEvent(event);
      
      expect(mockKafka.send).toHaveBeenCalledWith({
        topic: 'recommendation-events',
        messages: [
          {
            key: `${event.fromUserId}-${event.toUserId}`,
            value: JSON.stringify(event),
            timestamp: event.timestamp.toString()
          }
        ]
      });
    });

    it('should publish counter_updated events to analytics topic', async () => {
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
      
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishEvent(event);
      
      expect(mockKafka.send).toHaveBeenCalledWith({
        topic: 'analytics-events',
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

  describe('publishEvents', () => {
    it('should publish multiple events in batches by topic', async () => {
      const events: SocialGraphEvent[] = [
        {
          eventType: 'follow',
          fromUserId: 'user1',
          toUserId: 'user2',
          timestamp: Date.now(),
          metadata: {}
        },
        {
          eventType: 'block',
          fromUserId: 'user1',
          toUserId: 'user3',
          timestamp: Date.now(),
          metadata: {}
        },
        {
          eventType: 'follow_request_accepted',
          fromUserId: 'user2',
          toUserId: 'user1',
          timestamp: Date.now(),
          metadata: { requestId: 'req123' }
        },
        {
          eventType: 'counter_updated',
          fromUserId: 'user1',
          toUserId: 'user2',
          timestamp: Date.now(),
          metadata: { followersCount: 10 }
        }
      ];
      
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishEvents(events);
      
      // Should have been called for each topic
      expect(mockKafka.send).toHaveBeenCalledTimes(3);
    });

    it('should not publish events when events array is empty', async () => {
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishEvents([]);
      
      expect(mockKafka.send).not.toHaveBeenCalled();
    });
  });

  describe('publishFeedEvent', () => {
    it('should publish feed events with additional context', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };
      
      const context = {
        relationshipType: 'follow',
        context: 'user_interaction',
        source: 'web'
      };
      
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishFeedEvent(event, context);
      
      expect(mockKafka.send).toHaveBeenCalledWith({
        topic: 'social-feed-events',
        messages: [
          {
            key: `${event.fromUserId}-${event.toUserId}`,
            value: expect.stringContaining('user_interaction'),
            timestamp: expect.any(String)
          }
        ]
      });
    });
  });

  describe('publishRecommendationEvent', () => {
    it('should publish recommendation events with engagement data', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow_request_accepted',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };
      
      const engagementData = {
        engagementScore: 1.5,
        relationshipStrength: 'new_follow_via_request',
        source: 'mobile_app'
      };
      
      mockKafka.producer.mockReturnValue({
        connect: mockKafka.connect,
        send: mockKafka.send
      });
      
      mockKafka.connect.mockResolvedValue(undefined);
      mockKafka.send.mockResolvedValue(undefined);
      
      await kafkaEventPublisher.publishRecommendationEvent(event, engagementData);
      
      expect(mockKafka.send).toHaveBeenCalledWith({
        topic: 'recommendation-events',
        messages: [
          {
            key: `${event.fromUserId}-${event.toUserId}`,
            value: expect.stringContaining('user_engagement'),
            timestamp: expect.any(String)
          }
        ]
      });
    });
  });
});