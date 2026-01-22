/**
 * Background job for processing Data Subject Requests
 */

import { DSRService } from '../application/services/DSRService';
import { DSRRequest, DSRStatus } from '../domain/models/DSRRequest';
import { PostgresDSRRepository } from '../infrastructure/repositories/PostgresDSRRepository';
import { PostgresUserSettingsRepository } from '../infrastructure/repositories/PostgresUserSettingsRepository';
import { PostgresConsentAuditRepository } from '../infrastructure/repositories/PostgresConsentAuditRepository';
import { RedisClient } from '../infrastructure/redis-client';
import { KafkaService } from '../infrastructure/services/KafkaService';
import { RBACService } from '../application/services/RBACService';
import { S3Service } from '../infrastructure/services/S3Service';
import { NotificationService } from '../infrastructure/services/NotificationService';
import { metricsService } from '../infrastructure/metrics';
import { Pool } from 'pg';
import { LegalHoldService } from '../infrastructure/services/LegalHoldService';

interface DSRProcessingResult {
  requestId: string;
  status: DSRStatus;
  processed: number;
  failed: number;
  error?: string;
}

/**
 * DSR Processor handles background processing of Data Subject Requests
 * Supports: export, delete, correction with legal hold checking and real-time Kafka propagation
 */
export class DSRProcessor {
  private dsrService: DSRService;
  private isRunning: boolean = false;
  private processingInterval?: NodeJS.Timeout;
  private autoExportInterval?: NodeJS.Timeout;

  // Configuration
  private readonly PROCESSING_BATCH_SIZE = 10;
  private readonly PROCESSING_INTERVAL_MS = 60000; // 1 minute
  private readonly AUTO_EXPORT_INTERVAL_MS = 86400000; // 24 hours (weekly in production)
  private readonly PROCESSING_TIMEOUT_MS = 300000; // 5 minutes per request
  private readonly LEGAL_HOLD_CHECK_ENABLED = true;

  constructor(
    private readonly pool: Pool,
    private readonly redisClient: RedisClient,
    private readonly kafkaService?: KafkaService,
    private readonly rbacService?: RBACService,
    private readonly s3Service?: S3Service,
    private readonly notificationService?: NotificationService,
    private readonly legalHoldService?: LegalHoldService
  ) {
    const dsrRepository = new PostgresDSRRepository(pool);
    const userSettingsRepository = new PostgresUserSettingsRepository(pool);
    const consentAuditRepository = new PostgresConsentAuditRepository(pool);

    this.dsrService = new DSRService(
      dsrRepository,
      userSettingsRepository,
      consentAuditRepository,
      redisClient,
      rbacService,
      legalHoldService,
      s3Service,
      notificationService
    );
  }

  /**
   * Start the DSR processor with both immediate and scheduled processing
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.log('DSR Processor is already running');
      return;
    }

    this.isRunning = true;
    console.log('Starting DSR Processor');

    // Start immediate processing loop
    this.processingInterval = setInterval(
      () => this.processNextBatch().catch(err => 
        console.error('Error in DSR processing batch:', err)
      ),
      this.PROCESSING_INTERVAL_MS
    );

    // Start auto-export scheduler (weekly)
    this.autoExportInterval = setInterval(
      () => this.processAutoExports().catch(err => 
        console.error('Error in auto-export processing:', err)
      ),
      this.AUTO_EXPORT_INTERVAL_MS
    );

    // Process any pending requests immediately
    await this.processNextBatch();
    await this.processAutoExports();

    console.log('DSR Processor started successfully');
  }

  /**
   * Stop the processor and clean up
   */
  async stop(): Promise<void> {
    if (!this.isRunning) return;

    this.isRunning = false;
    if (this.processingInterval) clearInterval(this.processingInterval);
    if (this.autoExportInterval) clearInterval(this.autoExportInterval);

    console.log('DSR Processor stopped');
  }

  /**
   * Process next batch of pending DSR requests
   */
  private async processNextBatch(): Promise<void> {
    try {
      // Get pending requests from database
      const query = `
        SELECT id, user_id, type, scope, status, requested_at, region
        FROM dsr_requests
        WHERE status = 'pending'
        ORDER BY requested_at ASC
        LIMIT $1
      `;

      const result = await this.pool.query(query, [this.PROCESSING_BATCH_SIZE]);
      const requests = result.rows;

      console.log(`Processing ${requests.length} pending DSR requests`);

      for (const request of requests) {
        await this.processSingleRequest(request);
      }

      // Track metric
      metricsService.increment('dsr.batch.processed', requests.length);
    } catch (error) {
      console.error('Failed to process DSR batch:', error);
      metricsService.increment('dsr.batch.failed');
    }
  }

  /**
   * Process a single DSR request
   */
  private async processSingleRequest(requestData: any): Promise<void> {
    const startTime = Date.now();
    const requestId = requestData.id;
    const userId = requestData.user_id;

    try {
      console.log(`Processing DSR request ${requestId} for user ${userId}`);

      // Check legal hold before processing (especially for deletions)
      if (requestData.type === 'delete' && this.LEGAL_HOLD_CHECK_ENABLED) {
        const legalHoldKey = `legal_hold:${userId}`;
        const legalHold = await this.redisClient.get(legalHoldKey);

        if (legalHold) {
          console.warn(`Legal hold in place for user ${userId}, skipping deletion`);
          await this.updateDSRStatus(requestId, 'failed', 
            `Legal hold prevents processing: ${legalHold}`);
          metricsService.increment('dsr.legal_hold.blocked');
          return;
        }
      }

      // Route to appropriate processor
      let result: DSRProcessingResult;
      
      switch (requestData.type) {
        case 'export':
          result = await this.processExport(requestId, userId, requestData.scope);
          break;
        case 'delete':
          result = await this.processDelete(requestId, userId, requestData.scope, requestData.region);
          break;
        case 'correct':
          result = await this.processCorrection(requestId, userId, requestData.scope);
          break;
        default:
          throw new Error(`Unknown DSR type: ${requestData.type}`);
      }

      // Publish event to Kafka for downstream enforcement
      if (this.kafkaService) {
        await this.publishDSREvent(requestData.type, userId, requestData.scope, result.status);
      }

      // Update status based on result
      await this.updateDSRStatus(requestId, result.status);

      // Track metrics
      const duration = Date.now() - startTime;
      metricsService.histogram('dsr.processing.latency', duration, {
        type: requestData.type,
        status: result.status
      });

      console.log(`Completed DSR request ${requestId} in ${duration}ms with status ${result.status}`);
    } catch (error) {
      console.error(`Error processing DSR request ${requestId}:`, error);
      await this.updateDSRStatus(requestId, 'failed', (error as Error).message);
      metricsService.increment('dsr.processing.error');
    }
  }

  /**
   * Process data export request
   */
  private async processExport(
    requestId: string,
    userId: string,
    scope: any
  ): Promise<DSRProcessingResult> {
    try {
      metricsService.increment('dsr.export.processing');

      // Process export through DSR service
      await this.dsrService.processExport(requestId);

      metricsService.increment('dsr.export.completed');

      return {
        requestId,
        status: 'completed',
        processed: 1,
        failed: 0
      };
    } catch (error) {
      console.error(`Export failed for ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Process data deletion request
   */
  private async processDelete(
    requestId: string,
    userId: string,
    scope: any,
    region: string
  ): Promise<DSRProcessingResult> {
    try {
      metricsService.increment('dsr.delete.processing');

      // Process deletion through DSR service
      await this.dsrService.processDelete(requestId);

      metricsService.increment('dsr.delete.completed');

      return {
        requestId,
        status: 'completed',
        processed: 1,
        failed: 0
      };
    } catch (error) {
      console.error(`Deletion failed for ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Process data correction request
   */
  private async processCorrection(
    requestId: string,
    userId: string,
    scope: any
  ): Promise<DSRProcessingResult> {
    try {
      metricsService.increment('dsr.correct.processing');

      // Process correction through DSR service
      await this.dsrService.processCorrection(requestId);

      metricsService.increment('dsr.correct.completed');

      return {
        requestId,
        status: 'completed',
        processed: 1,
        failed: 0
      };
    } catch (error) {
      console.error(`Correction failed for ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Process weekly auto-exports for opted-in users
   */
  private async processAutoExports(): Promise<void> {
    try {
      console.log('Processing weekly auto-exports');

      // Process scheduled auto-exports through DSR service
      await this.dsrService.processScheduledAutoExports();

      metricsService.increment('dsr.auto_export.processed');
    } catch (error) {
      console.error('Failed to process auto-exports:', error);
      metricsService.increment('dsr.auto_export.failed');
    }
  }

  /**
   * Update DSR request status
   */
  private async updateDSRStatus(
    requestId: string,
    status: DSRStatus,
    message?: string
  ): Promise<void> {
    const query = `
      UPDATE dsr_requests
      SET status = $1, completed_at = NOW()
      WHERE id = $2
    `;

    try {
      await this.pool.query(query, [status, requestId]);
      if (message) {
        console.log(`Updated DSR ${requestId} to ${status}: ${message}`);
      }
    } catch (error) {
      console.error(`Failed to update DSR ${requestId}:`, error);
      throw error;
    }
  }

  /**
   * Publish DSR event to Kafka for downstream enforcement
   */
  private async publishDSREvent(
    type: string,
    userId: string,
    scope: any,
    status: DSRStatus
  ): Promise<void> {
    if (!this.kafkaService) return;

    const message = JSON.stringify({
      event_type: `dsr.${type}.${status}`,
      user_id: userId,
      scope,
      timestamp: new Date().toISOString()
    });

    await this.kafkaService.publish('dsr.events', message);
  }
}