import { Kafka, Producer } from 'kafkajs';
import { getConfig } from '@bootstrap/config';

export interface IndexEvent {
  id: string;
  canonicalId: string;
  type: string;
  action: 'indexed' | 'updated' | 'deleted' | 'bulk_indexed' | 'reindexed' | 'soft_deleted' | 'dsr_deleted' | 'bulk_deleted';
  timestamp: Date;
  metadata?: any;
}

export interface BulkIndexEvent {
  id: string;
  canonicalId: string;
  type: string;
  action: 'bulk_indexed' | 'bulk_deleted';
  timestamp: Date;
  contentCount: number;
  startTime?: Date;
  endTime?: Date;
}

export interface ReindexEvent {
  id: string;
  canonicalId: string;
  type: string;
  action: 'reindexed';
  timestamp: Date;
  contentType: string;
  startTime: Date;
  endTime: Date;
}

export class IndexEventProducer {
  private kafka: Kafka;
  private producer: Producer;
  private isConnected: boolean;

  constructor() {
    const config = getConfig();
    
    this.kafka = new Kafka({
      clientId: 'search-discovery-service',
      brokers: config.kafkaBrokers,
    });
    
    this.producer = this.kafka.producer();
    this.isConnected = false;
  }

  async connect(): Promise<void> {
    if (!this.isConnected) {
      await this.producer.connect();
      this.isConnected = true;
    }
  }

  async disconnect(): Promise<void> {
    if (this.isConnected) {
      await this.producer.disconnect();
      this.isConnected = false;
    }
  }

  async sendIndexEvent(event: IndexEvent): Promise<void> {
    try {
      await this.connect();
      
      const topic = this.getTopicForEventType(event.action);
      
      await this.producer.send({
        topic,
        messages: [
          {
            key: event.id,
            value: JSON.stringify({
              ...event,
              timestamp: event.timestamp.toISOString(),
            }),
          },
        ],
      });
    } catch (error) {
      console.error('Failed to send index event to Kafka:', error);
      throw new Error(`Failed to send index event: ${error}`);
    }
  }

  async sendBulkIndexEvent(event: BulkIndexEvent): Promise<void> {
    try {
      await this.connect();
      
      await this.producer.send({
        topic: 'search.index.bulk',
        messages: [
          {
            key: `bulk-${Date.now()}`,
            value: JSON.stringify({
              ...event,
              timestamp: event.timestamp.toISOString(),
              startTime: event.startTime?.toISOString(),
              endTime: event.endTime?.toISOString(),
            }),
          },
        ],
      });
    } catch (error) {
      console.error('Failed to send bulk index event to Kafka:', error);
      throw new Error(`Failed to send bulk index event: ${error}`);
    }
  }

  async sendReindexEvent(event: ReindexEvent): Promise<void> {
    try {
      await this.connect();
      
      await this.producer.send({
        topic: 'search.index.reindex',
        messages: [
          {
            key: `reindex-${event.contentType}-${Date.now()}`,
            value: JSON.stringify({
              ...event,
              timestamp: event.timestamp.toISOString(),
              startTime: event.startTime.toISOString(),
              endTime: event.endTime.toISOString(),
            }),
          },
        ],
      });
    } catch (error) {
      console.error('Failed to send reindex event to Kafka:', error);
      throw new Error(`Failed to send reindex event: ${error}`);
    }
  }

  private getTopicForEventType(action: IndexEvent['action'] | BulkIndexEvent['action'] | ReindexEvent['action']): string {
    switch (action) {
      case 'indexed':
      case 'updated':
      case 'soft_deleted':
      case 'dsr_deleted':
        return 'search.index.updated';
      case 'deleted':
        return 'search.index.deleted';
      case 'bulk_indexed':
      case 'bulk_deleted':
        return 'search.index.bulk';
      case 'reindexed':
        return 'search.index.reindex';
      default:
        return 'search.index.events';
    }
  }
}