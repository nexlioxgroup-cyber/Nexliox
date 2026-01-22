import { KafkaEventBus, RecommendationEvent, UserInteractionEvent, FeedbackEvent } from '../../src/infrastructure/eventbus/KafkaClient';
import { Kafka, Producer, Consumer } from 'kafkajs';

// Mock kafkajs
jest.mock('kafkajs');

const mockedKafka = Kafka as jest.MockedClass<typeof Kafka>;
const mockedProducer = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  send: jest.fn()
} as unknown as jest.Mocked<Producer>;

const mockedConsumer = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  subscribe: jest.fn(),
  run: jest.fn()
} as unknown as jest.Mocked<Consumer>;

describe('Kafka Event Bus Integration', () => {
  let kafkaEventBus: KafkaEventBus;

  beforeEach(() => {
    mockedKafka.mockImplementation(() => ({
      producer: () => mockedProducer,
      consumer: () => mockedConsumer
    } as any));

    kafkaEventBus = new KafkaEventBus();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('connect', () => {
    it('should successfully connect producer and consumer', async () => {
      mockedProducer.connect.mockResolvedValue(undefined as any);
      mockedConsumer.connect.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.connect()).resolves.not.toThrow();

      expect(mockedProducer.connect).toHaveBeenCalled();
      expect(mockedConsumer.connect).toHaveBeenCalled();
    });

    it('should handle connection errors gracefully', async () => {
      mockedProducer.connect.mockRejectedValue(new Error('Connection failed'));

      await expect(kafkaEventBus.connect()).rejects.toThrow('Connection failed');
    });
  });

  describe('disconnect', () => {
    it('should successfully disconnect producer and consumer', async () => {
      mockedProducer.disconnect.mockResolvedValue(undefined as any);
      mockedConsumer.disconnect.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.disconnect()).resolves.not.toThrow();

      expect(mockedProducer.disconnect).toHaveBeenCalled();
      expect(mockedConsumer.disconnect).toHaveBeenCalled();
    });
  });

  describe('sendRecommendationEvent', () => {
    it('should successfully send recommendation event to Kafka', async () => {
      const event: RecommendationEvent = {
        eventType: 'recommendation_generated',
        recommendationId: 'rec123',
        userId: 'user123',
        candidatesCount: 5,
        timestamp: new Date().toISOString(),
        context: { source: 'homepage' }
      };

      mockedProducer.send.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.sendRecommendationEvent(event)).resolves.not.toThrow();

      expect(mockedProducer.send).toHaveBeenCalledWith({
        topic: 'recommendation.events',
        messages: [
          {
            value: JSON.stringify(event),
            timestamp: expect.any(String)
          }
        ]
      });
    });
  });

  describe('sendUserInteractionEvent', () => {
    it('should successfully send user interaction event to Kafka', async () => {
      const event: UserInteractionEvent = {
        eventType: 'user_interaction',
        userId: 'user123',
        contentItemId: 'item456',
        interactionType: 'click',
        timestamp: new Date().toISOString()
      };

      mockedProducer.send.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.sendUserInteractionEvent(event)).resolves.not.toThrow();

      expect(mockedProducer.send).toHaveBeenCalledWith({
        topic: 'user.interactions',
        messages: [
          {
            value: JSON.stringify(event),
            timestamp: expect.any(String)
          }
        ]
      });
    });
  });

  describe('sendFeedbackEvent', () => {
    it('should successfully send feedback event to Kafka', async () => {
      const event: FeedbackEvent = {
        eventType: 'feedback_recorded',
        recommendationId: 'rec123',
        candidateId: 'item456',
        feedback: 'like',
        timestamp: new Date().toISOString()
      };

      mockedProducer.send.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.sendFeedbackEvent(event)).resolves.not.toThrow();

      expect(mockedProducer.send).toHaveBeenCalledWith({
        topic: 'recommendation.feedback',
        messages: [
          {
            value: JSON.stringify(event),
            timestamp: expect.any(String)
          }
        ]
      });
    });
  });

  describe('sendEvent', () => {
    it('should successfully send generic event to Kafka', async () => {
      const topic = 'test.topic';
      const event = { id: '123', message: 'test' };

      mockedProducer.send.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.sendEvent(topic, event)).resolves.not.toThrow();

      expect(mockedProducer.send).toHaveBeenCalledWith({
        topic,
        messages: [
          {
            value: JSON.stringify(event),
            timestamp: expect.any(String)
          }
        ]
      });
    });

    it('should handle send errors gracefully', async () => {
      const topic = 'test.topic';
      const event = { id: '123', message: 'test' };

      mockedProducer.send.mockRejectedValue(new Error('Network error'));

      await expect(kafkaEventBus.sendEvent(topic, event)).rejects.toThrow('Network error');
    });
  });

  describe('subscribeToTopic', () => {
    it('should successfully subscribe to a topic', async () => {
      const topic = 'test.topic';
      const handler = jest.fn();

      mockedConsumer.subscribe.mockResolvedValue(undefined as any);
      mockedConsumer.run.mockResolvedValue(undefined as any);

      await expect(kafkaEventBus.subscribeToTopic(topic, handler)).resolves.not.toThrow();

      expect(mockedConsumer.subscribe).toHaveBeenCalledWith({ topic, fromBeginning: true });
      expect(mockedConsumer.run).toHaveBeenCalledWith({
        eachMessage: expect.any(Function)
      });
    });

    it('should handle subscription errors gracefully', async () => {
      const topic = 'test.topic';
      const handler = jest.fn();

      mockedConsumer.subscribe.mockRejectedValue(new Error('Subscription failed'));

      await expect(kafkaEventBus.subscribeToTopic(topic, handler)).rejects.toThrow('Subscription failed');
    });
  });
});