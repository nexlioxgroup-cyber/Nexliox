import { Kafka, Producer, ProducerRecord } from 'kafkajs';

/**
 * Enhanced Kafka Event Publisher for Social Graph Service
 * 
 * This publisher provides comprehensive event publishing capabilities for integration
 * with various services including:
 * - Feed Service: Receives relationship change events for feed updates
 * - Recommendation Service: Receives engagement events for personalized recommendations
 * - Analytics Service: Receives counter updates for metrics and insights
 * - Notification Service: Receives events for user notifications
 * 
 * Features:
 * - Topic-based routing for different service types
 * - Batch event publishing for improved performance
 * - Specialized event types for different service needs
 * - Fallback mechanisms for backward compatibility
 */

export interface SocialGraphEvent {
  eventType: 'follow' | 'unfollow' | 'block' | 'unblock' | 'mute' | 'unmute' | 'follow_request_created' | 'follow_request_accepted' | 'follow_request_rejected' | 'counter_updated' | 'relationship_change' | 'social_graph_update' | 'user_engagement';
  fromUserId: string;
  toUserId: string;
  timestamp: number;
  metadata?: Record<string, any>;
}

export class KafkaEventPublisher {
  private producer: Producer;
  private isConnected = false;
  private readonly topics: Record<string, string>;

  constructor(private kafka: Kafka, private defaultTopic: string) {
    this.producer = kafka.producer();
    // Define topics for different services
    this.topics = {
      default: defaultTopic,
      feed: 'social-feed-events',
      recommendation: 'recommendation-events',
      analytics: 'analytics-events',
      notification: 'notification-events'
    };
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

  async publishEvent(event: SocialGraphEvent): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }

    // Determine the appropriate topic based on event type
    let topic = this.defaultTopic;
    switch (event.eventType) {
      case 'follow':
      case 'unfollow':
      case 'block':
      case 'unblock':
      case 'mute':
      case 'unmute':
      case 'relationship_change':
        topic = this.topics.feed;
        break;
      case 'follow_request_accepted':
      case 'follow_request_rejected':
      case 'user_engagement':
        topic = this.topics.recommendation;
        break;
      case 'counter_updated':
      case 'social_graph_update':
        topic = this.topics.analytics;
        break;
      default:
        topic = this.defaultTopic;
    }

    const message: ProducerRecord = {
      topic,
      messages: [
        {
          key: `${event.fromUserId}-${event.toUserId}`,
          value: JSON.stringify(event),
          timestamp: event.timestamp.toString()
        }
      ]
    };

    await this.producer.send(message);
  }

  /**
   * Publish multiple events in a batch for better performance
   * @param events - Array of events to publish
   */
  async publishEvents(events: SocialGraphEvent[]): Promise<void> {
    if (!this.isConnected) {
      await this.connect();
    }

    // Group events by topic
    const eventsByTopic: Record<string, SocialGraphEvent[]> = {};
    
    for (const event of events) {
      let topic = this.defaultTopic;
      switch (event.eventType) {
        case 'follow':
        case 'unfollow':
        case 'block':
        case 'unblock':
        case 'mute':
        case 'unmute':
        case 'relationship_change':
          topic = this.topics.feed;
          break;
        case 'follow_request_accepted':
        case 'follow_request_rejected':
        case 'user_engagement':
          topic = this.topics.recommendation;
          break;
        case 'counter_updated':
        case 'social_graph_update':
          topic = this.topics.analytics;
          break;
        default:
          topic = this.defaultTopic;
      }
      
      if (!eventsByTopic[topic]) {
        eventsByTopic[topic] = [];
      }
      eventsByTopic[topic].push(event);
    }

    // Send events for each topic
    for (const [topic, topicEvents] of Object.entries(eventsByTopic)) {
      const messages = topicEvents.map(event => ({
        key: `${event.fromUserId}-${event.toUserId}`,
        value: JSON.stringify(event),
        timestamp: event.timestamp.toString()
      }));

      const message: ProducerRecord = {
        topic,
        messages
      };

      await this.producer.send(message);
    }
  }

  /**
   * Publish a specialized event for feed services with additional context
   * @param event - The base social graph event
   * @param context - Additional context for feed services
   */
  async publishFeedEvent(event: SocialGraphEvent, context: Record<string, any>): Promise<void> {
    const feedEvent = {
      ...event,
      metadata: {
        ...event.metadata,
        ...context,
        service: 'social-graph',
        timestamp: Date.now()
      }
    };
    
    await this.publishEvent(feedEvent);
  }

  /**
   * Publish a specialized event for recommendation services with engagement data
   * @param event - The base social graph event
   * @param engagementData - Engagement metrics for recommendation services
   */
  async publishRecommendationEvent(event: SocialGraphEvent, engagementData: Record<string, any>): Promise<void> {
    const recommendationEvent = {
      ...event,
      eventType: 'user_engagement' as const,
      metadata: {
        ...event.metadata,
        ...engagementData,
        service: 'social-graph',
        timestamp: Date.now()
      }
    };
    
    await this.publishEvent(recommendationEvent);
  }
}
