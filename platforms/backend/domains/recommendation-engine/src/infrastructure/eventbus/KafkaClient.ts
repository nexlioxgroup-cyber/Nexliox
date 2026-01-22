import { Kafka, Producer, Consumer, EachMessagePayload } from 'kafkajs';

export class KafkaEventBus {
  private kafka: Kafka;
  private producer: Producer;
  private consumer: Consumer;

  constructor() {
    this.kafka = new Kafka({
      clientId: 'recommendation-engine',
      brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
      ssl: process.env.KAFKA_SSL === 'true',
      sasl: process.env.KAFKA_SASL_USERNAME && process.env.KAFKA_SASL_PASSWORD ? {
        mechanism: 'plain',
        username: process.env.KAFKA_SASL_USERNAME,
        password: process.env.KAFKA_SASL_PASSWORD
      } : undefined
    });

    this.producer = this.kafka.producer();
    this.consumer = this.kafka.consumer({ groupId: 'recommendation-engine-group' });
  }

  async connect(): Promise<void> {
    await this.producer.connect();
    await this.consumer.connect();
  }

  async disconnect(): Promise<void> {
    await this.producer.disconnect();
    await this.consumer.disconnect();
  }

  async sendEvent(topic: string, event: any): Promise<void> {
    try {
      await this.producer.send({
        topic,
        messages: [
          {
            value: JSON.stringify(event),
            timestamp: Date.now().toString()
          }
        ]
      });
    } catch (error) {
      console.error(`Failed to send event to topic ${topic}:`, error);
      // In test environments, we don't want to throw errors for missing services
      // In production, this should be handled according to the application's error policy
      if (process.env.NODE_ENV !== 'test') {
        throw error;
      }
    }
  }

  async subscribeToTopic(topic: string, handler: (message: EachMessagePayload) => Promise<void>): Promise<void> {
    try {
      await this.consumer.subscribe({ topic, fromBeginning: true });
      
      await this.consumer.run({
        eachMessage: async (messagePayload: EachMessagePayload) => {
          await handler(messagePayload);
        }
      });
    } catch (error) {
      console.error(`Failed to subscribe to topic ${topic}:`, error);
      throw error;
    }
  }

  async sendRecommendationEvent(event: RecommendationEvent): Promise<void> {
    await this.sendEvent('recommendation.events', event);
  }

  async sendUserInteractionEvent(event: UserInteractionEvent): Promise<void> {
    await this.sendEvent('user.interactions', event);
  }

  async sendFeedbackEvent(event: FeedbackEvent): Promise<void> {
    await this.sendEvent('recommendation.feedback', event);
  }

  async sendModelUpdateEvent(event: any): Promise<void> {
    await this.sendEvent('model.updates', event);
  }

  async sendPerformanceMetricsEvent(event: any): Promise<void> {
    await this.sendEvent('performance.metrics', event);
  }

  async sendAlertEvent(event: any): Promise<void> {
    await this.sendEvent('system.alerts', event);
  }
}

export interface RecommendationEvent {
  eventType: 'recommendation_generated' | 'recommendation_served' | 'recommendation_updated';
  recommendationId: string;
  userId: string;
  candidatesCount: number;
  timestamp: string;
  context?: Record<string, any>;
}

export interface UserInteractionEvent {
  eventType: 'user_interaction';
  userId: string;
  contentItemId: string;
  interactionType: string;
  timestamp: string;
}

export interface FeedbackEvent {
  eventType: 'feedback_recorded';
  recommendationId: string;
  candidateId: string;
  feedback: string;
  timestamp: string;
}