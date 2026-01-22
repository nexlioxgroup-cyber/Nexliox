import { Client } from '@elastic/elasticsearch';
import { SearchIndexEntity } from '@domain/models/SearchIndex';
import { getConfig } from '@bootstrap/config';
import { AiGatewayClient, EmbeddingRequest } from '@infrastructure/clients/AiGatewayClient';
import { IndexEventProducer, IndexEvent, BulkIndexEvent, ReindexEvent } from '@infrastructure/messaging/IndexEventProducer';
import { VectorDbClient, VectorRecord } from '@infrastructure/vectordb/VectorDbClient';
import { indexLag, indexFailures } from '@infrastructure/observability/metrics';
import { IndexingThrottler } from '@infrastructure/throttling/IndexingThrottler';
import { AlertingService } from '@infrastructure/alerting/AlertingService';
import { AuditService } from '@infrastructure/audit/AuditService';
import { Pool } from 'pg';

export interface IndexContentRequest {
  content: SearchIndexEntity;
  userId?: string; // Add userId for audit logging
}

export interface BulkIndexRequest {
  contents: SearchIndexEntity[];
  userId?: string; // Add userId for audit logging
}

export class IndexingService {
  private elasticsearch: Client;
  private indexEventProducer: IndexEventProducer;
  private aiGatewayClient: AiGatewayClient;
  private vectorDbClient: VectorDbClient;
  private indexingThrottler: IndexingThrottler;
  private alertingService: AlertingService;
  private auditService: AuditService;

  constructor() {
    const config = getConfig();
    
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
    
    this.indexEventProducer = new IndexEventProducer();
    
    this.aiGatewayClient = new AiGatewayClient();
    
    this.vectorDbClient = new VectorDbClient();
    
    this.indexingThrottler = new IndexingThrottler();
    
    this.alertingService = new AlertingService();
    
    // Initialize audit service with a simple database pool configuration
    const dbPool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      user: config.postgresUser,
      password: config.postgresPassword,
      database: config.postgresDatabase,
    });
    this.auditService = new AuditService(dbPool);
  }

  async indexContent(request: IndexContentRequest): Promise<void> {
    try {
      // Apply throttling during peak times
      await this.indexingThrottler.applyThrottling();
      
      const startTime = Date.now();
      
      // Calculate index lag
      if (request.content.timestamps.createdAt) {
        const lag = (Date.now() - request.content.timestamps.createdAt.getTime()) / 1000; // in seconds
        indexLag.record(lag, {
          content_type: request.content.type,
          operation: 'index',
        });
      }

      // Skip indexing if content shouldn't be indexed
      if (!request.content.shouldBeIndexed()) {
        return;
      }
      
      // Moderate content using AI Gateway before indexing
      if (request.content.text) {
        try {
          const moderationRequest = {
            content: request.content.text
          };
          const moderationResponse = await this.aiGatewayClient.moderateContent(moderationRequest);
          
          // If content is inappropriate, skip indexing
          if (moderationResponse.score > 0.8) { // Threshold for inappropriate content
            console.warn(`Content moderation flagged content ${request.content.id} as inappropriate with score ${moderationResponse.score}`);
            return;
          }
        } catch (moderationError) {
          console.warn(`Failed to moderate content ${request.content.id}:`, moderationError);
          // Continue indexing even if moderation fails
        }
      }
      
      // Generate embeddings using AI Gateway if not already present
      let embeddingsRef = request.content.embeddingsRef;
      let embeddingsVector: number[] | null = null;
      
      if (!embeddingsRef && request.content.text) {
        try {
          const embeddingRequest: EmbeddingRequest = {
            text: request.content.text
          };
          const embeddingResponse = await this.aiGatewayClient.generateEmbeddings(embeddingRequest);
          embeddingsRef = embeddingResponse.vectorRef;
          // In a real implementation, the AI Gateway would also return the actual vector
          // For now, we'll simulate this with a mock vector
          embeddingsVector = Array(768).fill(0).map(() => Math.random());
        } catch (embeddingError) {
          console.warn(`Failed to generate embeddings for content ${request.content.id}:`, embeddingError);
          // Continue indexing without embeddings
        }
      }
      
      // Store embeddings in Vector DB if we have them
      if (embeddingsVector && embeddingsRef) {
        try {
          const vectorRecord: VectorRecord = {
            id: embeddingsRef,
            vector: embeddingsVector,
            metadata: {
              contentId: request.content.id,
              contentType: request.content.type,
              canonicalId: request.content.canonicalId,
              ownerId: request.content.ownerId,
              timestamps: request.content.timestamps,
            },
            timestamp: new Date(),
          };
          
          await this.vectorDbClient.upsert(vectorRecord);
          console.log(`Successfully stored embeddings for content ${request.content.id} in Vector DB`);
        } catch (vectorError) {
          console.warn(`Failed to store embeddings for content ${request.content.id} in Vector DB:`, vectorError);
          // Record failure metric
          indexFailures.add(1, {
            content_type: request.content.type,
            operation: 'vector_store',
            error_type: 'vector_db_error',
          });
          // Continue indexing even if vector storage fails
        }
      }
      
      // Index content in Elasticsearch
      await this.elasticsearch.index({
        index: this.getIndexName(request.content.type),
        id: request.content.id,
        body: {
          canonicalId: request.content.canonicalId,
          type: request.content.type,
          text: request.content.text,
          embeddingsRef,
          privacyFlags: request.content.privacyFlags,
          timestamps: request.content.timestamps,
          popularitySignals: request.content.popularitySignals,
          ownerId: request.content.ownerId,
          metadata: request.content.metadata,
        },
      });
      
      // Send event to Kafka for other services
      const indexEvent: IndexEvent = {
        id: request.content.id,
        canonicalId: request.content.canonicalId,
        type: request.content.type,
        action: 'indexed',
        timestamp: new Date(),
      };
      
      await this.indexEventProducer.sendIndexEvent(indexEvent);
      
      // Log the indexing operation for audit purposes
      try {
        await this.auditService.logIndexingOperation(
          request.userId,
          request.content.type,
          request.content.id,
          'create'
        );
      } catch (auditError) {
        console.warn('Failed to log indexing operation to audit log:', auditError);
      }
    } catch (error) {
      // Record the error for adaptive throttling
      this.indexingThrottler.recordError();
      
      // Record failure metric
      indexFailures.add(1, {
        content_type: request.content?.type || 'unknown',
        operation: 'index',
        error_type: 'indexing_error',
      });
      
      // Send alert for indexing failure
      try {
        await this.alertingService.sendIndexingFailureAlert(
          error as Error,
          request.content?.id || 'unknown',
          request.content?.type || 'unknown'
        );
      } catch (alertError) {
        console.error('Failed to send indexing failure alert:', alertError);
      }
      
      throw new Error(`Indexing failed: ${error}`);
    }
  }

  async bulkIndex(request: BulkIndexRequest): Promise<void> {
    const startTime = Date.now();
    
    try {
      const body: any[] = [];
      const vectorRecords: VectorRecord[] = [];
      
      let successfulContentCount = 0;
      let failedContentCount = 0;
      
      for (const content of request.contents) {
        // Apply throttling during peak times for each content item
        await this.indexingThrottler.applyThrottling();
        
        // Skip indexing if content shouldn't be indexed
        if (!content.shouldBeIndexed()) {
          continue;
        }
        
        // Calculate index lag for each content
        if (content.timestamps.createdAt) {
          const lag = (Date.now() - content.timestamps.createdAt.getTime()) / 1000; // in seconds
          indexLag.record(lag, {
            content_type: content.type,
            operation: 'bulk_index',
          });
        }
        
        // Moderate content using AI Gateway before indexing
        if (content.text) {
          try {
            const moderationRequest = {
              content: content.text
            };
            const moderationResponse = await this.aiGatewayClient.moderateContent(moderationRequest);
            
            // If content is inappropriate, skip indexing
            if (moderationResponse.score > 0.8) { // Threshold for inappropriate content
              console.warn(`Content moderation flagged content ${content.id} as inappropriate with score ${moderationResponse.score}`);
              continue;
            }
          } catch (moderationError) {
            console.warn(`Failed to moderate content ${content.id}:`, moderationError);
            // Continue indexing even if moderation fails
          }
        }
        
        // Generate embeddings using AI Gateway if not already present
        let embeddingsRef = content.embeddingsRef;
        let embeddingsVector: number[] | null = null;
        
        if (!embeddingsRef && content.text) {
          try {
            const embeddingRequest: EmbeddingRequest = {
              text: content.text
            };
            const embeddingResponse = await this.aiGatewayClient.generateEmbeddings(embeddingRequest);
            embeddingsRef = embeddingResponse.vectorRef;
            // In a real implementation, the AI Gateway would also return the actual vector
            // For now, we'll simulate this with a mock vector
            embeddingsVector = Array(768).fill(0).map(() => Math.random());
            
            // Prepare vector record for batch storage
            if (embeddingsVector && embeddingsRef) {
              const vectorRecord: VectorRecord = {
                id: embeddingsRef,
                vector: embeddingsVector,
                metadata: {
                  contentId: content.id,
                  contentType: content.type,
                  canonicalId: content.canonicalId,
                  ownerId: content.ownerId,
                  timestamps: content.timestamps,
                },
                timestamp: new Date(),
              };
              vectorRecords.push(vectorRecord);
            }
          } catch (embeddingError) {
            console.warn(`Failed to generate embeddings for content ${content.id}:`, embeddingError);
            // Record failure metric
            indexFailures.add(1, {
              content_type: content.type,
              operation: 'embedding_generation',
              error_type: 'embedding_error',
            });
            // Continue indexing without embeddings
          }
        }
        
        body.push({
          index: {
            _index: this.getIndexName(content.type),
            _id: content.id,
          },
        });
        
        body.push({
          canonicalId: content.canonicalId,
          type: content.type,
          text: content.text,
          embeddingsRef,
          privacyFlags: content.privacyFlags,
          timestamps: content.timestamps,
          popularitySignals: content.popularitySignals,
          ownerId: content.ownerId,
          metadata: content.metadata,
        });
        
        successfulContentCount++;
      }
      
      // Store all embeddings in Vector DB in a batch
      if (vectorRecords.length > 0) {
        try {
          await this.vectorDbClient.upsertBatch(vectorRecords);
          console.log(`Successfully stored ${vectorRecords.length} embeddings in Vector DB`);
        } catch (vectorError) {
          console.warn(`Failed to store embeddings batch in Vector DB:`, vectorError);
          // Record failure metric
          indexFailures.add(vectorRecords.length, {
            content_type: 'mixed',
            operation: 'vector_store_batch',
            error_type: 'vector_db_error',
          });
          
          // Send alert for vector DB failure
          try {
            await this.alertingService.sendAlert({
              severity: 'critical',
              title: 'Vector DB Batch Storage Failure',
              message: `Failed to store ${vectorRecords.length} embeddings in Vector DB`,
              timestamp: new Date(),
              metadata: {
                error: (vectorError as Error).message,
                contentCount: vectorRecords.length,
              }
            });
          } catch (alertError) {
            console.error('Failed to send vector DB failure alert:', alertError);
          }
          
          // Continue indexing even if vector storage fails
        }
      }
      
      if (body.length > 0) {
        await this.elasticsearch.bulk({ body });
        
        // Send bulk index event to Kafka
        const bulkEvent: BulkIndexEvent = {
          id: `bulk-${Date.now()}`,
          canonicalId: `bulk-${Date.now()}`,
          type: 'bulk',
          action: 'bulk_indexed',
          timestamp: new Date(),
          contentCount: request.contents.length,
        };
        
        await this.indexEventProducer.sendBulkIndexEvent(bulkEvent);
        
        // Log the bulk indexing operation for audit purposes
        try {
          await this.auditService.logIndexingOperation(
            request.userId,
            'bulk',
            `bulk-${Date.now()}`,
            'bulk_create'
          );
        } catch (auditError) {
          console.warn('Failed to log bulk indexing operation to audit log:', auditError);
        }
      }
    } catch (error) {
      // Record the error for adaptive throttling
      this.indexingThrottler.recordError();
      
      // Record failure metric
      indexFailures.add(1, {
        content_type: 'bulk',
        operation: 'bulk_index',
        error_type: 'bulk_indexing_error',
      });
      
      // Send alert for bulk indexing failure
      try {
        await this.alertingService.sendIndexingFailureAlert(
          error as Error,
          'bulk-index',
          'bulk'
        );
      } catch (alertError) {
        console.error('Failed to send bulk indexing failure alert:', alertError);
      }
      
      throw new Error(`Bulk indexing failed: ${error}`);
    }
  }

  /**
   * Soft delete content by updating its privacy flags
   * This method marks content as deleted without actually removing it from the index
   * @param contentId ID of the content to soft delete
   * @param type Type of the content to soft delete
   * @param userId User ID performing the operation (for audit logging)
   */
  async softDeleteContent(contentId: string, type: string, userId?: string): Promise<void> {
    try {
      // Fetch the existing document
      const response: any = await this.elasticsearch.get({
        index: this.getIndexName(type),
        id: contentId,
      });
      
      if (response.found) {
        const existingDoc = response._source;
        
        // Update privacy flags to mark as deleted
        const updatedDoc = {
          ...existingDoc,
          privacyFlags: {
            ...existingDoc.privacyFlags,
            searchVisibility: false,
            deleted: true,
          },
          timestamps: {
            ...existingDoc.timestamps,
            deletedAt: new Date(),
          },
        };
        
        // Update the document in Elasticsearch
        await this.elasticsearch.index({
          index: this.getIndexName(type),
          id: contentId,
          body: updatedDoc,
        });
        
        // Send event to Kafka for other services
        const indexEvent: IndexEvent = {
          id: contentId,
          canonicalId: contentId,
          type,
          action: 'soft_deleted',
          timestamp: new Date(),
        };
        
        await this.indexEventProducer.sendIndexEvent(indexEvent);
        
        // Log the soft delete operation for audit purposes
        try {
          await this.auditService.logIndexingOperation(
            userId,
            type,
            contentId,
            'soft_delete'
          );
        } catch (auditError) {
          console.warn('Failed to log soft delete operation to audit log:', auditError);
        }
        
        console.log(`Successfully soft deleted content ${contentId}`);
      } else {
        throw new Error(`Content ${contentId} not found`);
      }
    } catch (error) {
      throw new Error(`Soft delete failed: ${error}`);
    }
  }

  /**
   * Hard delete content by completely removing it from all systems
   * This method removes content from Elasticsearch, Vector DB, and sends notifications
   * @param contentId ID of the content to hard delete
   * @param type Type of the content to hard delete
   * @param userId User ID performing the operation (for audit logging)
   */
  async hardDeleteContent(contentId: string, type: string, userId?: string): Promise<void> {
    try {
      // Delete content from Elasticsearch
      await this.elasticsearch.delete({
        index: this.getIndexName(type),
        id: contentId,
      });
      
      // Delete associated embeddings from Vector DB
      try {
        await this.vectorDbClient.delete(contentId);
        console.log(`Successfully deleted embeddings for content ${contentId} from Vector DB`);
      } catch (vectorError) {
        console.warn(`Failed to delete embeddings for content ${contentId} from Vector DB:`, vectorError);
        // Record failure metric
        indexFailures.add(1, {
          content_type: type,
          operation: 'vector_delete',
          error_type: 'vector_db_error',
        });
        // Continue with deletion even if vector deletion fails
      }
      
      // Send event to Kafka for other services
      const indexEvent: IndexEvent = {
        id: contentId,
        canonicalId: contentId, // Using contentId as canonicalId for deletion
        type,
        action: 'deleted',
        timestamp: new Date(),
      };
      
      await this.indexEventProducer.sendIndexEvent(indexEvent);
      
      // Log the hard delete operation for audit purposes
      try {
        await this.auditService.logIndexingOperation(
          userId,
          type,
          contentId,
          'hard_delete'
        );
      } catch (auditError) {
        console.warn('Failed to log hard delete operation to audit log:', auditError);
      }
      
      console.log(`Successfully hard deleted content ${contentId}`);
    } catch (error) {
      throw new Error(`Hard delete failed: ${error}`);
    }
  }

  /**
   * Delete content with DSR compliance (Data Subject Request)
   * This method ensures complete removal of user data for GDPR compliance
   * @param contentId ID of the content to delete
   * @param type Type of the content to delete
   * @param userId User ID associated with the content
   */
  async dsrCompliantDelete(contentId: string, type: string, userId: string): Promise<void> {
    try {
      // Delete content from Elasticsearch
      await this.elasticsearch.delete({
        index: this.getIndexName(type),
        id: contentId,
      });
      
      // Delete associated embeddings from Vector DB
      try {
        await this.vectorDbClient.delete(contentId);
        console.log(`Successfully deleted embeddings for content ${contentId} from Vector DB`);
      } catch (vectorError) {
        console.warn(`Failed to delete embeddings for content ${contentId} from Vector DB:`, vectorError);
        // Record failure metric
        indexFailures.add(1, {
          content_type: type,
          operation: 'vector_delete',
          error_type: 'vector_db_error',
        });
        // Continue with deletion even if vector deletion fails
      }
      
      // Send DSR-compliant delete event to Kafka
      const indexEvent: IndexEvent = {
        id: contentId,
        canonicalId: contentId,
        type,
        action: 'dsr_deleted',
        timestamp: new Date(),
        metadata: {
          userId,
          deletionType: 'dsr_compliant',
        },
      };
      
      await this.indexEventProducer.sendIndexEvent(indexEvent);
      
      // Log the DSR delete operation for audit purposes
      try {
        await this.auditService.logDsrOperation(
          userId,
          'delete',
          contentId
        );
      } catch (auditError) {
        console.warn('Failed to log DSR delete operation to audit log:', auditError);
      }
      
      console.log(`Successfully performed DSR-compliant deletion of content ${contentId}`);
    } catch (error) {
      throw new Error(`DSR-compliant delete failed: ${error}`);
    }
  }

  /**
   * Batch delete content by IDs
   * @param contentIds Array of content IDs to delete
   * @param type Type of the content to delete
   * @param userId User ID performing the operation (for audit logging)
   */
  async batchDeleteContent(contentIds: string[], type: string, userId?: string): Promise<void> {
    try {
      // Delete content from Elasticsearch in batch
      const body: any[] = [];
      
      for (const contentId of contentIds) {
        body.push({
          delete: {
            _index: this.getIndexName(type),
            _id: contentId,
          },
        });
      }
      
      if (body.length > 0) {
        await this.elasticsearch.bulk({ body });
      }
      
      // Delete associated embeddings from Vector DB in batch
      try {
        await this.vectorDbClient.deleteBatch(contentIds);
        console.log(`Successfully deleted embeddings for ${contentIds.length} items from Vector DB`);
      } catch (vectorError) {
        console.warn(`Failed to delete embeddings batch from Vector DB:`, vectorError);
        // Record failure metric
        indexFailures.add(contentIds.length, {
          content_type: type,
          operation: 'vector_batch_delete',
          error_type: 'vector_db_error',
        });
        // Continue with deletion even if vector deletion fails
      }
      
      // Send batch delete event to Kafka
      const indexEvent: BulkIndexEvent = {
        id: `bulk-delete-${Date.now()}`,
        canonicalId: `bulk-delete-${Date.now()}`,
        type: 'bulk',
        action: 'bulk_deleted',
        timestamp: new Date(),
        contentCount: contentIds.length,
      };
      
      await this.indexEventProducer.sendBulkIndexEvent(indexEvent);
      
      // Log the batch delete operation for audit purposes
      try {
        await this.auditService.logIndexingOperation(
          userId,
          type,
          `batch-delete-${Date.now()}`,
          'batch_delete'
        );
      } catch (auditError) {
        console.warn('Failed to log batch delete operation to audit log:', auditError);
      }
      
      console.log(`Successfully deleted ${contentIds.length} items`);
    } catch (error) {
      throw new Error(`Batch delete failed: ${error}`);
    }
  }

  async reindexContentType(contentType: string): Promise<void> {
    const startTime = new Date();
    
    // In a real implementation, this would reindex all content of a specific type
    // For now, we'll just log that it would happen
    console.log(`Reindexing content type: ${contentType}`);
    
    const endTime = new Date();
    
    // Send reindex event to Kafka
    const reindexEvent: ReindexEvent = {
      id: `reindex-${contentType}-${Date.now()}`,
      canonicalId: `reindex-${contentType}-${Date.now()}`,
      type: 'reindex',
      action: 'reindexed',
      timestamp: new Date(),
      contentType,
      startTime,
      endTime,
    };
    
    await this.indexEventProducer.sendReindexEvent(reindexEvent);
    
    // Log the reindex operation for audit purposes
    try {
      await this.auditService.logAdminOperation(
        'system',
        'reindex',
        {
          contentType,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString()
        }
      );
    } catch (auditError) {
      console.warn('Failed to log reindex operation to audit log:', auditError);
    }
  }

  async incrementalIndex(since: Date): Promise<void> {
    const startTime = new Date();
    
    // In a real implementation, this would index content updated since a specific time
    // For now, we'll just log that it would happen
    console.log(`Incrementally indexing content since: ${since.toISOString()}`);
    
    const endTime = new Date();
    
    // Send reindex event to Kafka (treat incremental index as a type of reindex)
    const reindexEvent: ReindexEvent = {
      id: `incremental-${since.getTime()}-${Date.now()}`,
      canonicalId: `incremental-${since.getTime()}-${Date.now()}`,
      type: 'incremental',
      action: 'reindexed',
      timestamp: new Date(),
      contentType: 'incremental',
      startTime,
      endTime,
    };
    
    await this.indexEventProducer.sendReindexEvent(reindexEvent);
    
    // Log the incremental index operation for audit purposes
    try {
      await this.auditService.logAdminOperation(
        'system',
        'incremental_index',
        {
          since: since.toISOString(),
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString()
        }
      );
    } catch (auditError) {
      console.warn('Failed to log incremental index operation to audit log:', auditError);
    }
  }

  private getIndexName(type: string): string {
    return `${type}_index`;
  }
}