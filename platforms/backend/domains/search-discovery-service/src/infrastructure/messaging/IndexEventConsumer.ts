import { Kafka, Consumer, EachMessagePayload } from 'kafkajs';
import { getConfig } from '@bootstrap/config';
import { IndexingService } from '@application/services/IndexingService';
import { SearchIndexEntity } from '@domain/models/SearchIndex';

export interface IndexUpdateMessage {
  id: string;
  canonicalId: string;
  type: string;
  action: 'created' | 'updated' | 'deleted';
  data?: any;
  timestamp: string;
}

export class IndexEventConsumer {
  private kafka: Kafka;
  private consumer: Consumer;
  private indexingService: IndexingService;
  private topics: string[];
  private isRunning: boolean;

  constructor(indexingService: IndexingService) {
    const config = getConfig();
    
    this.kafka = new Kafka({
      clientId: 'search-discovery-consumer',
      brokers: config.kafkaBrokers,
    });
    
    this.consumer = this.kafka.consumer({ groupId: 'search-discovery-group' });
    this.indexingService = indexingService;
    this.topics = [
      'content.created',
      'content.updated',
      'content.deleted',
      'user.profile.updated',
      'product.catalog.updated'
    ];
    this.isRunning = false;
  }

  async connect(): Promise<void> {
    if (!this.isRunning) {
      await this.consumer.connect();
      for (const topic of this.topics) {
        await this.consumer.subscribe({ topic, fromBeginning: true });
      }
      this.isRunning = true;
    }
  }

  async disconnect(): Promise<void> {
    if (this.isRunning) {
      await this.consumer.disconnect();
      this.isRunning = false;
    }
  }

  async startProcessing(): Promise<void> {
    await this.connect();
    
    await this.consumer.run({
      eachMessage: async (payload: EachMessagePayload) => {
        try {
          await this.processMessage(payload);
        } catch (error) {
          console.error('Error processing Kafka message:', error);
        }
      },
    });
  }

  private async processMessage(payload: EachMessagePayload): Promise<void> {
    const { topic, message } = payload;
    
    if (!message.value) {
      return;
    }
    
    try {
      const messageData: IndexUpdateMessage = JSON.parse(message.value.toString());
      console.log(`Processing message from topic ${topic}:`, messageData);
      
      switch (topic) {
        case 'content.created':
        case 'content.updated':
          await this.handleContentUpsert(messageData);
          break;
          
        case 'content.deleted':
          await this.handleContentDelete(messageData);
          break;
          
        case 'user.profile.updated':
          await this.handleUserProfileUpdate(messageData);
          break;
          
        case 'product.catalog.updated':
          await this.handleProductCatalogUpdate(messageData);
          break;
          
        default:
          console.warn(`Unknown topic: ${topic}`);
      }
    } catch (error) {
      console.error(`Failed to process message from topic ${topic}:`, error);
      // In a production environment, we might want to send to a dead letter queue
    }
  }

  private async handleContentUpsert(message: IndexUpdateMessage): Promise<void> {
    try {
      if (!message.data) {
        console.warn('Content upsert message missing data:', message);
        return;
      }
      
      // Create SearchIndexEntity from message data
      const searchIndex = SearchIndexEntity.create(
        message.canonicalId,
        message.type,
        message.data.text || '',
        message.data.embeddingsRef,
        {
          searchVisibility: message.data.privacyFlags?.searchVisibility ?? true
        },
        {
          viewCount: message.data.popularitySignals?.viewCount || 0,
          likeCount: message.data.popularitySignals?.likeCount || 0,
          shareCount: message.data.popularitySignals?.shareCount || 0
        },
        message.data.ownerId,
        message.data.metadata
      );
      
      // Index the content
      await this.indexingService.indexContent({
        content: searchIndex
      });
      
      console.log(`Successfully indexed content: ${message.id}`);
    } catch (error) {
      console.error(`Failed to handle content upsert for ${message.id}:`, error);
      throw error;
    }
  }

  private async handleContentDelete(message: IndexUpdateMessage): Promise<void> {
    try {
      // Delete content from index
      await this.indexingService.hardDeleteContent(message.id, message.type);
      console.log(`Successfully deleted content from index: ${message.id}`);
    } catch (error) {
      console.error(`Failed to handle content delete for ${message.id}:`, error);
      throw error;
    }
  }

  private async handleUserProfileUpdate(message: IndexUpdateMessage): Promise<void> {
    try {
      if (!message.data) {
        console.warn('User profile update message missing data:', message);
        return;
      }
      
      // For user profile updates, we might want to reindex all content owned by this user
      // This is a simplified implementation - in practice, you might want to do this asynchronously
      console.log(`User profile updated: ${message.id}. Consider reindexing user content.`);
    } catch (error) {
      console.error(`Failed to handle user profile update for ${message.id}:`, error);
      throw error;
    }
  }

  private async handleProductCatalogUpdate(message: IndexUpdateMessage): Promise<void> {
    try {
      if (!message.data) {
        console.warn('Product catalog update message missing data:', message);
        return;
      }
      
      // Handle product catalog updates
      console.log(`Product catalog updated: ${message.id}`);
    } catch (error) {
      console.error(`Failed to handle product catalog update for ${message.id}:`, error);
      throw error;
    }
  }
}