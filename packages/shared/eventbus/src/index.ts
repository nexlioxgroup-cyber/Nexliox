import { Kafka, Producer, Consumer, EachMessagePayload } from 'kafkajs';
import logger from '@nexliox/logger';
import { DomainEvent } from '@nexliox/types';

const loggerInstance = logger;

export class EventBus {
  private static instance: EventBus;
  private kafka: Kafka;
  private producer: Producer;
  private consumers: Map<string, Consumer> = new Map();

  private constructor() {
    this.kafka = new Kafka({
      clientId: 'nexliox-eventbus',
      brokers: ['localhost:9092'] // In a real implementation, this would come from config
    });
    
    this.producer = this.kafka.producer();
  }

  public static getInstance(): EventBus {
    if (!EventBus.instance) {
      EventBus.instance = new EventBus();
    }
    return EventBus.instance;
  }

  // Initialize the event bus
  async initialize(): Promise<void> {
    await this.producer.connect();
    loggerInstance.info('EventBus producer connected');
  }

  // Publish an event
  async publish(topic: string, event: DomainEvent): Promise<void> {
    try {
      await this.producer.send({
        topic,
        messages: [
          {
            key: event.id,
            value: JSON.stringify(event),
            headers: {
              eventType: event.type,
              timestamp: event.timestamp.toISOString()
            }
          }
        ]
      });
      
      loggerInstance.info('Event published', { topic, eventId: event.id, eventType: event.type });
    } catch (error) {
      loggerInstance.error('Failed to publish event', { error, topic, eventId: event.id });
      throw error;
    }
  }

  // Subscribe to events
  async subscribe(topic: string, groupId: string, handler: (event: DomainEvent) => Promise<void>): Promise<void> {
    try {
      const consumer = this.kafka.consumer({ groupId });
      await consumer.connect();
      await consumer.subscribe({ topic, fromBeginning: true });
      
      await consumer.run({
        eachMessage: async (payload: EachMessagePayload) => {
          try {
            const event: DomainEvent = JSON.parse(payload.message.value?.toString() || '{}');
            await handler(event);
            
            loggerInstance.info('Event processed', { 
              topic, 
              eventId: event.id, 
              eventType: event.type,
              partition: payload.partition,
              offset: payload.message.offset
            });
          } catch (error) {
            loggerInstance.error('Failed to process event', { 
              error, 
              topic, 
              partition: payload.partition,
              offset: payload.message.offset
            });
          }
        }
      });
      
      this.consumers.set(groupId, consumer);
      loggerInstance.info('Subscribed to topic', { topic, groupId });
    } catch (error) {
      loggerInstance.error('Failed to subscribe to topic', { error, topic, groupId });
      throw error;
    }
  }

  // Close the event bus
  async close(): Promise<void> {
    await this.producer.disconnect();
    
    for (const [groupId, consumer] of this.consumers) {
      await consumer.disconnect();
      loggerInstance.info('Consumer disconnected', { groupId });
    }
    
    this.consumers.clear();
    loggerInstance.info('EventBus closed');
  }
}

export const eventBus = EventBus.getInstance();