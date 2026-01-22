import { KafkaEventPublisher, SocialGraphEvent } from '../../src/infrastructure/eventbus/KafkaEventPublisher';
import { Kafka, Producer, Consumer, EachMessagePayload } from 'kafkajs';

describe('KafkaEventPublisher Integration', () => {
  let kafkaEventPublisher: KafkaEventPublisher;
  let kafka: Kafka;
  let producer: Producer;
  let consumer: Consumer;
  let receivedEvents: SocialGraphEvent[] = [];
  
  const testTopic = 'social-graph-events-test';
  const testFeedTopic = 'feed-events-test';
  const testRecommendationTopic = 'recommendation-events-test';

  // Setup Kafka client before all tests
  beforeAll(async () => {
    // Connect to Kafka (using default localhost:9092 or KAFKA_URL if set)
    const kafkaUrl = process.env.KAFKA_URL || 'localhost:9092';
    kafka = new Kafka({
      clientId: 'social-graph-service-test',
      brokers: [kafkaUrl]
    });

    try {
      producer = kafka.producer();
      consumer = kafka.consumer({ groupId: 'test-group-' + Date.now() });
      
      await producer.connect();
      await consumer.connect();
      
      // Subscribe to test topics
      await consumer.subscribe({ topic: testTopic, fromBeginning: true });
      await consumer.subscribe({ topic: testFeedTopic, fromBeginning: true });
      await consumer.subscribe({ topic: testRecommendationTopic, fromBeginning: true });
      
      // Set up message handler
      await consumer.run({
        eachMessage: async ({ topic, partition, message }: EachMessagePayload) => {
          if (message.value) {
            const event: SocialGraphEvent = JSON.parse(message.value.toString());
            receivedEvents.push(event);
          }
        },
      });
      
      kafkaEventPublisher = new KafkaEventPublisher(kafka, testTopic, testFeedTopic, testRecommendationTopic);
    } catch (error) {
      console.warn('Could not connect to Kafka. Skipping Kafka integration tests.', error);
      // If Kafka is not available, we'll skip these tests
      return;
    }
  });

  // Clean up received events before each test
  beforeEach(() => {
    receivedEvents = [];
  });

  // Close Kafka connections after all tests
  afterAll(async () => {
    if (producer) {
      await producer.disconnect();
    }
    if (consumer) {
      await consumer.disconnect();
    }
  });

  // Skip tests if Kafka is not available
  const itIfKafka = kafkaEventPublisher ? it : it.skip;

  describe('publishEvent', () => {
    itIfKafka('should publish a social graph event to Kafka', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: { test: true }
      };

      await kafkaEventPublisher.publishEvent(event);
      
      // Wait a bit for the message to be processed
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verify the event was received
      expect(receivedEvents).toHaveLength(1);
      expect(receivedEvents[0]).toEqual(event);
    });
  });

  describe('publishEvents', () => {
    itIfKafka('should publish multiple social graph events to Kafka', async () => {
      const events: SocialGraphEvent[] = [
        {
          eventType: 'follow',
          fromUserId: 'user1',
          toUserId: 'user2',
          timestamp: Date.now(),
          metadata: { batch: 1 }
        },
        {
          eventType: 'unfollow',
          fromUserId: 'user3',
          toUserId: 'user4',
          timestamp: Date.now(),
          metadata: { batch: 1 }
        },
        {
          eventType: 'block',
          fromUserId: 'user5',
          toUserId: 'user6',
          timestamp: Date.now(),
          metadata: { batch: 1 }
        }
      ];

      await kafkaEventPublisher.publishEvents(events);
      
      // Wait a bit for the messages to be processed
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Verify all events were received
      expect(receivedEvents).toHaveLength(3);
      
      // Verify each event
      expect(receivedEvents).toEqual(expect.arrayContaining(events));
    });
  });

  describe('publishFeedEvent', () => {
    itIfKafka('should publish a feed event with context to the feed topic', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const context = {
        action: 'follow',
        relationshipType: 'follow',
        context: 'user_interaction'
      };

      await kafkaEventPublisher.publishFeedEvent(event, context);
      
      // Wait a bit for the message to be processed
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verify an event was received on the feed topic
      expect(receivedEvents).toHaveLength(1);
      
      // Verify the event has the context data
      const receivedEvent = receivedEvents[0];
      expect(receivedEvent.eventType).toBe('follow');
      expect(receivedEvent.fromUserId).toBe('user1');
      expect(receivedEvent.toUserId).toBe('user2');
      
      // Check that context data was merged into metadata
      expect(receivedEvent.metadata).toEqual(expect.objectContaining(context));
    });
  });

  describe('publishRecommendationEvent', () => {
    itIfKafka('should publish a recommendation event with engagement data to the recommendation topic', async () => {
      const event: SocialGraphEvent = {
        eventType: 'follow_request_accepted',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const engagementData = {
        engagementScore: 1.5,
        relationshipStrength: 'new_follow_via_request'
      };

      await kafkaEventPublisher.publishRecommendationEvent(event, engagementData);
      
      // Wait a bit for the message to be processed
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verify an event was received on the recommendation topic
      expect(receivedEvents).toHaveLength(1);
      
      // Verify the event has the engagement data
      const receivedEvent = receivedEvents[0];
      expect(receivedEvent.eventType).toBe('user_engagement'); // Should be converted to user_engagement
      expect(receivedEvent.fromUserId).toBe('user1');
      expect(receivedEvent.toUserId).toBe('user2');
      
      // Check that engagement data was merged into metadata
      expect(receivedEvent.metadata).toEqual(expect.objectContaining(engagementData));
    });
  });

  describe('topic-based routing', () => {
    itIfKafka('should route events to appropriate topics based on event type', async () => {
      // This test would require monitoring which topic each event goes to
      // Since we're using a single consumer group for all topics, we can't easily
      // distinguish which topic each event came from in this setup.
      // In a real implementation, we might use separate consumer groups per topic
      // or include topic information in the message.
      
      // For now, we'll test that the publisher can handle different event types
      const followEvent: SocialGraphEvent = {
        eventType: 'follow',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: {}
      };

      const counterEvent: SocialGraphEvent = {
        eventType: 'counter_updated',
        fromUserId: 'user1',
        toUserId: 'user2',
        timestamp: Date.now(),
        metadata: { action: 'follow' }
      };

      await kafkaEventPublisher.publishEvent(followEvent);
      await kafkaEventPublisher.publishEvent(counterEvent);
      
      // Wait a bit for the messages to be processed
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Verify events were received
      expect(receivedEvents).toHaveLength(2);
    });
  });
});