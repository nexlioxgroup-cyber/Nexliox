import { Kafka, Producer, ProducerConfig } from 'kafkajs';
import { getConfig } from '@bootstrap/config';

export interface PaymentEventMessage {
  eventType: 'payment_intent.created' | 'payment_intent.captured' | 'payment_intent.failed' | 
             'payout.initiated' | 'payout.completed' | 'payout.failed' |
             'refund.created' | 'refund.processed' | 'refund.failed' |
             'dispute.created' | 'dispute.resolved' | 'dispute.rejected';
  timestamp: Date;
  data: any;
  metadata?: Record<string, any>;
}

export class KafkaProducerService {
  private readonly kafka: Kafka;
  private readonly producer: Producer;
  private isInitialized: boolean = false;

  constructor() {
    const config = getConfig();
    
    this.kafka = new Kafka({
      clientId: 'payments-orchestration-service',
      brokers: config.kafkaBrokers,
      retry: {
        initialRetryTime: 100,
        retries: 8
      }
    });

    const producerConfig: ProducerConfig = {
      allowAutoTopicCreation: true,
      transactionTimeout: 30000
    };

    this.producer = this.kafka.producer(producerConfig);
  }

  /**
   * Initialize the Kafka producer
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    try {
      await this.producer.connect();
      this.isInitialized = true;
      console.log('Kafka producer initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Kafka producer:', error);
      throw error;
    }
  }

  /**
   * Send a payment event message to Kafka
   * @param topic The Kafka topic to send the message to
   * @param message The payment event message to send
   * @param key Optional message key for partitioning
   */
  async sendPaymentEvent(topic: string, message: PaymentEventMessage, key?: string): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Kafka producer is not initialized. Call initialize() first.');
    }

    try {
      await this.producer.send({
        topic,
        messages: [{
          key,
          value: JSON.stringify(message),
          timestamp: message.timestamp.getTime().toString()
        }]
      });

      console.log(`Successfully sent payment event to topic ${topic}:`, {
        eventType: message.eventType,
        key
      });
    } catch (error) {
      console.error(`Failed to send payment event to topic ${topic}:`, error);
      throw error;
    }
  }

  /**
   * Send multiple payment events in a batch
   * @param topic The Kafka topic to send the messages to
   * @param messages Array of payment event messages to send
   */
  async sendPaymentEventsBatch(topic: string, messages: PaymentEventMessage[], key?: string): Promise<void> {
    if (!this.isInitialized) {
      throw new Error('Kafka producer is not initialized. Call initialize() first.');
    }

    try {
      const kafkaMessages = messages.map(msg => ({
        key,
        value: JSON.stringify(msg),
        timestamp: msg.timestamp.getTime().toString()
      }));

      await this.producer.send({
        topic,
        messages: kafkaMessages
      });

      console.log(`Successfully sent batch of ${messages.length} payment events to topic ${topic}`);
    } catch (error) {
      console.error(`Failed to send batch of payment events to topic ${topic}:`, error);
      throw error;
    }
  }

  /**
   * Disconnect the Kafka producer
   */
  async disconnect(): Promise<void> {
    if (this.isInitialized) {
      try {
        await this.producer.disconnect();
        this.isInitialized = false;
        console.log('Kafka producer disconnected successfully');
      } catch (error) {
        console.error('Failed to disconnect Kafka producer:', error);
        throw error;
      }
    }
  }
}