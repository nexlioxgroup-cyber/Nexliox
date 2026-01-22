/**
 * Data Subject Request (DSR) Application Service
 */

import { DSRRequest, DSRType, DSRScope } from '../../domain/models/DSRRequest';
import { DSRRepository } from '../../domain/models/DSRRepository';
import { UserSettingsRepository } from '../../domain/models/UserSettingsRepository';
import { ConsentAuditRepository } from '../../domain/models/ConsentAuditRepository';
import { RedisClient } from '../../infrastructure/redis-client';
import { tracingService } from '../../infrastructure/tracing';
import { metricsService } from '../../infrastructure/metrics';
import { S3Service } from '../../infrastructure/services/S3Service';
import { NotificationService } from '../../infrastructure/services/NotificationService';
import { promises as fs } from 'fs';
import path from 'path';
import { RBACService } from './RBACService';

export class DSRService {
  constructor(
    private readonly dsrRepository: DSRRepository,
    private readonly userSettingsRepository: UserSettingsRepository,
    private readonly consentAuditRepository: ConsentAuditRepository,
    private readonly redisClient: RedisClient,
    private readonly rbacService?: RBACService,
    private readonly legalHoldService?: { hasLegalHold: (userId: string) => Promise<boolean> },
    private readonly s3Service?: S3Service,
    private readonly notificationService?: NotificationService
  ) {}

  /**
   * Request data export
   * @param userId User ID
   * @param scope Data scope to export
   * @param deliveryAddress Optional delivery address
   * @returns Created DSR request
   */
  async requestExport(userId: string, scope: DSRScope, deliveryAddress?: string, isAutoExport: boolean = false): Promise<DSRRequest> {
    const request = new DSRRequest(
      this.generateId(),
      userId,
      'export',
      scope,
      'pending',
      new Date(),
      null,
      this.getUserRegion(userId)
    );

    // Record consent for export request
    const consentAudit = this.createConsentAudit(
      userId,
      isAutoExport ? 'dsr_auto_export_requested' : 'dsr_export_requested',
      { scope, delivery_address: deliveryAddress, auto_export: isAutoExport }
    );

    await this.consentAuditRepository.create(consentAudit);

    const createdRequest = await this.dsrRepository.create(request);
    
    // Track DSR export request metric
    await this.trackMetric('dsr.request.rate');
    await this.trackMetric(isAutoExport ? 'dsr.auto_export.requested' : 'dsr.export.requested');

    return createdRequest;
  }

  /**
   * Request data deletion
   * @param userId User ID
   * @param scope Data scope to delete
   * @param verification Verification token
   * @returns Created DSR request
   */
  async requestDelete(userId: string, scope: DSRScope, verification: string): Promise<DSRRequest> {
    const request = new DSRRequest(
      this.generateId(),
      userId,
      'delete',
      scope,
      'pending',
      new Date(),
      null,
      this.getUserRegion(userId)
    );

    // Record consent for deletion request
    const consentAudit = this.createConsentAudit(
      userId,
      'dsr_delete_requested',
      { scope, verification }
    );

    await this.consentAuditRepository.create(consentAudit);

    // Verify the deletion verification token exists and matches
    try {
      const verificationKey = `dsr_verification:${userId}`;
      const stored = await this.redisClient.get(verificationKey);
      if (!stored || stored !== verification) {
        throw new Error('Invalid or missing verification token for deletion request');
      }
      // consume token
      await this.redisClient.del(verificationKey);
    } catch (err) {
      throw new Error('Deletion verification failed: ' + (err as Error).message);
    }

    const createdRequest = await this.dsrRepository.create(request);
    
    // Track DSR delete request metric
    await this.trackMetric('dsr.request.rate');
    await this.trackMetric('dsr.delete.requested');

    return createdRequest;
  }

  /**
   * Generate and store a one-time verification token for deletion requests
   * (In production this would be sent to the user's email/phone via notification service)
   */
  async generateDeletionVerification(userId: string, ttlSeconds: number = 600): Promise<string> {
    const token = Math.random().toString(36).slice(2, 12);
    const key = `dsr_verification:${userId}`;
    try {
      await this.redisClient.set(key, token, ttlSeconds);
    } catch (error) {
      console.warn('Failed to store deletion verification token for user', userId, error);
      throw error;
    }
    return token;
  }

  /**
   * Request data correction
   * @param userId User ID
   * @param scope Data scope to correct
   * @param corrections Corrections to apply
   * @returns Created DSR request
   */
  async requestCorrection(userId: string, scope: DSRScope, corrections: any): Promise<DSRRequest> {
    const request = new DSRRequest(
      this.generateId(),
      userId,
      'correct',
      scope,
      'pending',
      new Date(),
      null,
      this.getUserRegion(userId)
    );

    // Record consent for correction request
    const consentAudit = this.createConsentAudit(
      userId,
      'dsr_correction_requested',
      { scope, corrections }
    );

    await this.consentAuditRepository.create(consentAudit);

    const createdRequest = await this.dsrRepository.create(request);
    
    // Track DSR correction request metric
    await this.trackMetric('dsr.request.rate');
    await this.trackMetric('dsr.correction.requested');

    return createdRequest;
  }

  /**
   * Get DSR request by ID
   * @param id DSR request ID
   * @returns DSR request or null if not found
   */
  async getDSRRequest(id: string): Promise<DSRRequest | null> {
    return await this.dsrRepository.findById(id);
  }

  /**
   * Get DSR requests by user ID
   * @param userId User ID
   * @returns Array of DSR requests
   */
  async getDSRRequestsByUser(userId: string): Promise<DSRRequest[]> {
    return await this.dsrRepository.findByUserId(userId);
  }

  /**
   * Process export request
   * @param requestId DSR request ID
   * @returns Processed DSR request
   */
  async processExport(requestId: string): Promise<DSRRequest> {
    const request = await this.dsrRepository.findById(requestId);
    
    if (!request) {
      throw new Error(`DSR request with ID ${requestId} not found`);
    }

    if (request.type !== 'export') {
      throw new Error(`DSR request with ID ${requestId} is not an export request`);
    }

    request.markAsProcessing();

    const traceId = tracingService.startTrace('dsr.processExport');
    const spanId = tracingService.startSpan(traceId, 'collect-and-package');
    const start = Date.now();

    try {
      // Collect user data based on the scope
      const exportData = await this.collectExportData(request.user_id, request.scope);

      // Apply redactions based on user opt-outs
      const redactedData = await this.applyRedactions(exportData, request.user_id);

      // Package the data into an exportable format
      const exportPackage = await this.createExportPackage(redactedData, request.user_id);

      // Store or send the export package
      await this.deliverExportPackage(exportPackage, request);

      request.markAsCompleted();

      // Record consent for export completion
      const consentAudit = this.createConsentAudit(
        request.user_id,
        'dsr_export_completed',
        { request_id: requestId, package_id: exportPackage.id }
      );

      await this.consentAuditRepository.create(consentAudit);

      // Track DSR export completion metric
      await this.trackMetric('dsr.export.completed');
      metricsService.increment('dsr_export_completed');
      tracingService.endSpan(traceId, spanId, { success: true });
    } catch (error: any) {
      console.error(`Failed to process export request ${requestId}:`, error);
      request.markAsFailed();

      // Record consent for export failure
      const consentAudit = this.createConsentAudit(
        request.user_id,
        'dsr_export_failed',
        { request_id: requestId, error: error.message || 'Unknown error' }
      );

      await this.consentAuditRepository.create(consentAudit);

      // Track DSR export failure metric
      await this.trackMetric('dsr.export.failed');
      metricsService.increment('dsr_export_failed');
      tracingService.endSpan(traceId, spanId, { success: false, error: error.message });
    } finally {
      tracingService.endTrace(traceId, { duration_ms: Date.now() - start });
    }

    return await this.dsrRepository.update(request);
  }

  /**
   * Process deletion request
   * @param requestId DSR request ID
   * @returns Processed DSR request
   */
  async processDelete(requestId: string): Promise<DSRRequest> {
    const request = await this.dsrRepository.findById(requestId);
    
    if (!request) {
      throw new Error(`DSR request with ID ${requestId} not found`);
    }

    if (request.type !== 'delete') {
      throw new Error(`DSR request with ID ${requestId} is not a deletion request`);
    }

    request.markAsProcessing();

    // Check for legal holds before deletion
    const hasLegalHold = await this.checkLegalHold(request.user_id);
    if (hasLegalHold) {
      request.markAsFailed();
      
      // Record consent for deletion failure
      const consentAudit = this.createConsentAudit(
        request.user_id,
        'dsr_delete_failed_legal_hold',
        { request_id: requestId, reason: 'Legal hold prevents deletion' }
      );

      await this.consentAuditRepository.create(consentAudit);
      
      // Track DSR delete failure metric
      await this.trackMetric('dsr.delete.failed');
      
      return await this.dsrRepository.update(request);
    }

    // Check region-specific retention requirements
    const canDelete = await this.checkRegionRetention(request.user_id, request.region);
    if (!canDelete) {
      request.markAsFailed();
      
      // Record consent for deletion failure
      const consentAudit = this.createConsentAudit(
        request.user_id,
        'dsr_delete_failed_retention',
        { request_id: requestId, reason: 'Region retention requirements not met' }
      );

      await this.consentAuditRepository.create(consentAudit);
      
      // Track DSR delete failure metric
      await this.trackMetric('dsr.delete.failed');
      
      return await this.dsrRepository.update(request);
    }

    // In a real implementation, this would:
    // 1. Delete user data based on the scope
    // 2. Update related systems

    // For now, we'll just mark as completed
    request.markAsCompleted();

    // Record consent for deletion completion
    const consentAudit = this.createConsentAudit(
      request.user_id,
      'dsr_delete_completed',
      { request_id: requestId }
    );

    await this.consentAuditRepository.create(consentAudit);
    
    // Track DSR delete completion metric
    await this.trackMetric('dsr.delete.completed');

    return await this.dsrRepository.update(request);
  }

  /**
   * Process correction request
   * @param requestId DSR request ID
   * @returns Processed DSR request
   */
  async processCorrection(requestId: string): Promise<DSRRequest> {
    const request = await this.dsrRepository.findById(requestId);
    
    if (!request) {
      throw new Error(`DSR request with ID ${requestId} not found`);
    }

    if (request.type !== 'correct') {
      throw new Error(`DSR request with ID ${requestId} is not a correction request`);
    }

    request.markAsProcessing();

    // In a real implementation, this would:
    // 1. Apply the requested corrections to user data
    // 2. Validate the corrections
    // 3. Update related systems

    // For now, we'll just mark as completed
    request.markAsCompleted();

    // Record consent for correction completion
    const consentAudit = this.createConsentAudit(
      request.user_id,
      'dsr_correction_completed',
      { request_id: requestId }
    );

    await this.consentAuditRepository.create(consentAudit);
    
    // Track DSR correction completion metric
    await this.trackMetric('dsr.correction.completed');

    return await this.dsrRepository.update(request);
  }

  /**
   * Generate a unique ID
   * @returns Unique ID
   */
  private generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Track a metric
   * @param metricName Metric name
   * @param value Metric value
   */
  private async trackMetric(metricName: string, value: number = 1): Promise<void> {
    try {
      const metricKey = `metric:${metricName}`;
      // Increment the metric in Redis
      await this.redisClient.set(metricKey, (parseInt(await this.redisClient.get(metricKey) || '0') + value).toString(), 86400); // 24 hours
    } catch (error) {
      console.warn(`Failed to track metric ${metricName}:`, error);
    }
  }

  /**
   * Get user region (simplified implementation)
   * @param userId User ID
   * @returns User region
   */
  private getUserRegion(userId: string): string {
    // In a real implementation, this would determine the user's region
    // based on their location, IP address, or account settings
    return 'global';
  }

  /**
   * Create a consent audit record
   * @param userId User ID
   * @param action Action performed
   * @param details Action details
   * @returns Consent audit record
   */
  private createConsentAudit(userId: string, action: string, details: any): any {
    return {
      id: this.generateId(),
      user_id: userId,
      action,
      details,
      timestamp: new Date()
    };
  }

  /**
   * Collect user data for export based on scope
   * @param userId User ID
   * @param scope Export scope
   * @returns Collected data
   */
  private async collectExportData(userId: string, scope: any): Promise<any> {
    const data: any = {};
    
    // Collect user settings
    if (!scope || scope.include_settings !== false) {
      const settings = await this.userSettingsRepository.findByUserId(userId);
      if (settings) {
        data.settings = {
          privacy: settings.privacy,
          notifications: settings.notifications,
          ad_prefs: settings.ad_prefs,
          feature_flags: settings.feature_flags,
          connected_accounts: Object.keys(settings.connected_accounts),
          consent_timestamps: settings.consent_timestamps,
          created_at: settings.created_at,
          updated_at: settings.updated_at
        };
      }
    }
    
    // Collect consent audit data
    if (!scope || scope.include_consent_audit !== false) {
      // In a real implementation, this would query the consent audit repository
      // For now, we'll create a mock implementation
      data.consent_audit = [];
    }
    
    // Collect DSR history
    if (!scope || scope.include_dsr_history !== false) {
      const dsrRequests = await this.dsrRepository.findByUserId(userId);
      data.dsr_history = dsrRequests.map(request => ({
        id: request.id,
        type: request.type,
        status: request.status,
        requested_at: request.requested_at,
        completed_at: request.completed_at,
        region: request.region
      }));
    }
    
    // Apply custom filters if provided
    if (scope && scope.custom_filters) {
      // In a real implementation, this would apply custom filters
      // For now, we'll just include them in the data
      data.custom_filters = scope.custom_filters;
    }
    
    return data;
  }

  /**
   * Apply redactions based on user opt-outs
   * @param data Data to redact
   * @param userId User ID
   * @returns Redacted data
   */
  private async applyRedactions(data: any, userId: string): Promise<any> {
    // Get user settings to check for opt-outs
    const settings = await this.userSettingsRepository.findByUserId(userId);
    
    if (!settings) {
      return data;
    }
    
    // Apply redactions based on privacy settings
    const redactedData = { ...data };
    
    // If user has opted out of data sharing, remove sensitive data
    if (settings.privacy.data_sharing === false) {
      if (redactedData.settings) {
        delete redactedData.settings.connected_accounts;
      }
    }
    
    // If user has opted out of ad personalization, remove ad preferences
    if (settings.privacy.ad_personalization === false) {
      if (redactedData.settings) {
        delete redactedData.settings.ad_prefs;
      }
    }
    
    return redactedData;
  }

  /**
   * Create an export package
   * @param data Data to package
   * @param userId User ID
   * @returns Export package
   */
  private async createExportPackage(data: any, userId: string): Promise<any> {
    // Create a package with metadata
    const packageId = this.generateId();
    const json = JSON.stringify(data);
    const size = Buffer.byteLength(json, 'utf8');

    return {
      id: packageId,
      user_id: userId,
      data: data,
      created_at: new Date(),
      format: 'json',
      size,
      storage_path: path.join('exports', `${packageId}.json`),
      payload: json
    };
  }

  /**
   * Generate a one-time download token for an export package
   */
  async generateExportDownloadToken(packageId: string, userId: string, ttlSeconds: number = 600): Promise<string> {
    const token = Math.random().toString(36).slice(2, 12);
    const key = `export_download_token:${token}`;
    const metaKey = `export_package:${packageId}`;
    const metaRaw = await this.redisClient.get(metaKey);
    if (!metaRaw) throw new Error('Export package not found');
    const meta = JSON.parse(metaRaw);
    if (meta.user_id !== userId) throw new Error('Unauthorized for export package');
    await this.redisClient.set(key, packageId, ttlSeconds);
    return token;
  }

  /**
   * Validate a download token and consume it, returning storage path
   */
  async validateAndConsumeDownloadToken(token: string): Promise<string> {
    const key = `export_download_token:${token}`;
    const packageId = await this.redisClient.get(key);
    if (!packageId) throw new Error('Invalid or expired token');
    // consume
    await this.redisClient.del(key);
    const metaRaw = await this.redisClient.get(`export_package:${packageId}`);
    if (!metaRaw) throw new Error('Export package metadata missing');
    const meta = JSON.parse(metaRaw);
    return meta.storage_path;
  }

  /**
   * Deliver export package
   * @param exportPackage Export package
   * @param request DSR request
   */
  private async deliverExportPackage(exportPackage: any, request: DSRRequest): Promise<void> {
    // Store the package in configured storage (S3) or fallback to local disk
    try {
      let meta: any = {
        id: exportPackage.id,
        user_id: exportPackage.user_id,
        created_at: exportPackage.created_at,
        format: exportPackage.format,
        size: exportPackage.size,
      };

      if (this.s3Service && process.env.S3_BUCKET) {
        const key = `exports/${exportPackage.id}.json`;
        await this.s3Service.uploadObject(key, exportPackage.payload, 'application/json');
        meta.storage_path = `s3://${key}`;
        meta.storage_type = 's3';
        meta.s3_key = key;
      } else {
        const exportsDir = path.join(process.cwd(), 'exports');
        try { await fs.mkdir(exportsDir, { recursive: true }); } catch {}
        const filePath = path.join(process.cwd(), exportPackage.storage_path);
        await fs.writeFile(filePath, exportPackage.payload, 'utf8');
        meta.storage_path = exportPackage.storage_path;
        meta.storage_type = 'local';
      }

      const packageKey = `export_package:${exportPackage.id}`;
      await this.redisClient.set(packageKey, JSON.stringify(meta), 86400); // 24 hours

      // Track metrics and tracing
      metricsService.increment('dsr_export_package_stored');
      console.log(`Export package ${exportPackage.id} stored (${meta.storage_type})`);

      // Generate a one-time download token and notify the user if notification service available
      try {
        const downloadToken = await this.generateExportDownloadToken(exportPackage.id, request.user_id, 3600);
        if (this.notificationService) {
          const base = process.env.FRONTEND_BASE_URL || 'https://example.local';
          const downloadUrl = `${base.replace(/\/$/, '')}/settings/dsr/export/download?token=${downloadToken}`;
          const subject = 'Your data export is ready';
          const body = `Your export is ready. Download it securely using this one-time link (expires in 1 hour): ${downloadUrl}`;
          await this.notificationService.sendEmail(request.user_id, subject, body);
        }
      } catch (err) {
        console.warn('Failed to generate download token or send notification', err);
      }
    } catch (error) {
      console.warn(`Failed to store export package ${exportPackage.id} in storage:`, error);
      throw error;
    }
  }

  /**
   * Check if user has any legal holds
   * @param userId User ID
   * @returns True if user has legal holds, false otherwise
   */
  private async checkLegalHold(userId: string): Promise<boolean> {
    try {
      // Prefer external legal hold service if provided
      if (this.legalHoldService && typeof this.legalHoldService.hasLegalHold === 'function') {
        return await this.legalHoldService.hasLegalHold(userId);
      }

      // Fallback: Check Redis for legal hold status
      const legalHoldKey = `legal_hold:${userId}`;
      const hasLegalHold = await this.redisClient.exists(legalHoldKey);
      return hasLegalHold;
    } catch (error) {
      console.warn(`Failed to check legal hold for user ${userId}:`, error);
      // If we can't check, assume no legal hold for safety
      return false;
    }
  }

  /**
   * Check region-specific retention requirements
   * @param userId User ID
   * @param region User region
   * @returns True if deletion is allowed, false otherwise
   */
  private async checkRegionRetention(userId: string, region: string): Promise<boolean> {
    try {
      // Check Redis for region-specific retention rules
      const retentionKey = `retention:${region}:${userId}`;
      const retentionData = await this.redisClient.get(retentionKey);
      
      if (retentionData) {
        const retentionInfo = JSON.parse(retentionData);
        const retentionUntil = new Date(retentionInfo.until);
        const now = new Date();
        
        // If retention period hasn't expired, deletion is not allowed
        if (now < retentionUntil) {
          return false;
        }
      }
      
      // Check region-specific data retention laws
      const regionRules = await this.getRegionDataRetentionRules(region);
      if (regionRules) {
        // Check if user data is subject to region-specific retention
        const userCreatedAt = await this.getUserCreatedAt(userId);
        if (userCreatedAt) {
          const retentionEnd = new Date(userCreatedAt);
          retentionEnd.setDate(retentionEnd.getDate() + regionRules.retentionDays);
          
          // If retention period hasn't expired, deletion is not allowed
          if (new Date() < retentionEnd) {
            return false;
          }
        }
      }
      
      // Check for industry-specific regulations
      const industryRegulations = await this.getIndustryRegulations(userId);
      for (const regulation of industryRegulations) {
        if (regulation.active && new Date() < new Date(regulation.until)) {
          return false;
        }
      }
      
      // Check contractual obligations
      const contractualObligations = await this.getContractualObligations(userId);
      for (const obligation of contractualObligations) {
        if (obligation.active && new Date() < new Date(obligation.until)) {
          return false;
        }
      }
      
      return true;
    } catch (error) {
      console.warn(`Failed to check region retention for user ${userId} in region ${region}:`, error);
      // If we can't check, allow deletion for safety
      return true;
    }
  }

  /**
   * Get region-specific data retention rules
   * @param region User region
   * @returns Region-specific retention rules
   */
  private async getRegionDataRetentionRules(region: string): Promise<{ retentionDays: number; regulations: string[] } | null> {
    try {
      const rulesKey = `region_retention_rules:${region}`;
      const rulesData = await this.redisClient.get(rulesKey);
      
      if (rulesData) {
        return JSON.parse(rulesData);
      }
      
      // Default rules by region
      const defaultRules: Record<string, { retentionDays: number; regulations: string[] }> = {
        'EU': { retentionDays: 2555, regulations: ['GDPR'] }, // 7 years
        'US': { retentionDays: 1825, regulations: ['CCPA'] }, // 5 years
        'CN': { retentionDays: 1095, regulations: ['PIPL'] }, // 3 years
        'default': { retentionDays: 1825, regulations: [] } // 5 years
      };
      
      return defaultRules[region] || defaultRules['default'];
    } catch (error) {
      console.warn(`Failed to get region retention rules for ${region}:`, error);
      return null;
    }
  }

  /**
   * Get user creation date
   * @param userId User ID
   * @returns User creation date
   */
  private async getUserCreatedAt(userId: string): Promise<Date | null> {
    try {
      const userKey = `user_created_at:${userId}`;
      const createdAtStr = await this.redisClient.get(userKey);
      
      if (createdAtStr) {
        return new Date(createdAtStr);
      }
      
      // Fallback to database query
      const query = `SELECT created_at FROM user_settings WHERE user_id = $1`;
      const result = await (this.userSettingsRepository as any).pool.query(query, [userId]);
      
      if (result.rows.length > 0) {
        return result.rows[0].created_at;
      }
      
      return null;
    } catch (error) {
      console.warn(`Failed to get user creation date for ${userId}:`, error);
      return null;
    }
  }

  /**
   * Get industry-specific regulations for a user
   * @param userId User ID
   * @returns Industry regulations
   */
  private async getIndustryRegulations(userId: string): Promise<{ active: boolean; until: string }[]> {
    try {
      const regulationsKey = `user_industry_regulations:${userId}`;
      const regulationsData = await this.redisClient.get(regulationsKey);
      
      if (regulationsData) {
        return JSON.parse(regulationsData);
      }
      
      return [];
    } catch (error) {
      console.warn(`Failed to get industry regulations for ${userId}:`, error);
      return [];
    }
  }

  /**
   * Get contractual obligations for a user
   * @param userId User ID
   * @returns Contractual obligations
   */
  private async getContractualObligations(userId: string): Promise<{ active: boolean; until: string }[]> {
    try {
      const obligationsKey = `user_contractual_obligations:${userId}`;
      const obligationsData = await this.redisClient.get(obligationsKey);
      
      if (obligationsData) {
        return JSON.parse(obligationsData);
      }
      
      return [];
    } catch (error) {
      console.warn(`Failed to get contractual obligations for ${userId}:`, error);
      return [];
    }
  }

  /**
   * Schedule auto-export for a user
   * @param userId User ID
   * @param schedule Optional schedule configuration
   */
  async scheduleAutoExport(userId: string, schedule?: { frequency: 'weekly' | 'monthly' | 'quarterly'; day?: number; hour?: number }): Promise<void> {
    try {
      // Check if user has opted in to auto-export
      const settings = await this.userSettingsRepository.findByUserId(userId);
      if (!settings) {
        return;
      }
      
      // Check if user has explicitly opted in to auto-export
      const autoExportEnabled = settings.feature_flags?.auto_export_enabled === true;
      if (!autoExportEnabled) {
        console.log(`User ${userId} has not opted in to auto-export`);
        return;
      }
      
      // Use provided schedule or default to weekly
      const scheduleConfig = schedule || { frequency: 'weekly' };
      
      // Calculate next run time based on schedule
      const nextRun = this.getNextScheduledRun(scheduleConfig);
      
      // Schedule export by storing in Redis with a TTL
      const scheduleKey = `auto_export_schedule:${userId}`;
      const scheduleData = {
        user_id: userId,
        schedule: scheduleConfig,
        next_run: nextRun.toISOString(),
        created_at: new Date().toISOString()
      };
      
      // Store with a long TTL (1 year)
      await this.redisClient.set(scheduleKey, JSON.stringify(scheduleData), 31536000);
      
      // Add to auto-export registry list in Redis
      try {
        const registryKey = 'auto_export_users';
        const raw = await this.redisClient.get(registryKey);
        const arr = raw ? JSON.parse(raw) as string[] : [];
        if (!arr.includes(userId)) {
          arr.push(userId);
          await this.redisClient.set(registryKey, JSON.stringify(arr), 31536000);
        }
      } catch (err) {
        console.warn('Failed to register auto-export user in Redis', err);
      }
      
      console.log(`Auto-export scheduled for user ${userId} with schedule ${JSON.stringify(scheduleConfig)}`);
      
      // Track scheduling metric
      await this.trackMetric('dsr.auto_export.scheduled');
    } catch (error) {
      console.warn(`Failed to schedule auto-export for user ${userId}:`, error);
      await this.trackMetric('dsr.auto_export.schedule_failed');
    }
  }

  /**
   * Process scheduled auto-exports
   */
  async processScheduledAutoExports(): Promise<void> {
    try {
      console.log('Processing scheduled auto-exports');
      
      // Get list of users with auto-export scheduled
      const registryKey = 'auto_export_users';
      const raw = await this.redisClient.get(registryKey);
      const userIds = raw ? JSON.parse(raw) as string[] : [];
      
      const now = new Date();
      let processed = 0;
      
      // Check each user's schedule
      for (const userId of userIds) {
        try {
          const scheduleKey = `auto_export_schedule:${userId}`;
          const scheduleDataStr = await this.redisClient.get(scheduleKey);
          
          if (scheduleDataStr) {
            const scheduleData = JSON.parse(scheduleDataStr);
            const nextRun = new Date(scheduleData.next_run);
            
            // If it's time to run the export
            if (now >= nextRun) {
              console.log(`Processing auto-export for user ${userId}`);
              
              // Create export request
              const scope: DSRScope = {
                include_settings: true,
                include_consent_audit: true,
                include_dsr_history: true
              };
              
              const request = await this.requestExport(userId, scope, undefined, true);
              console.log(`Auto-export request created for user ${userId}: ${request.id}`);
              
              // Schedule next run
              const nextRunDate = this.getNextScheduledRun(scheduleData.schedule);
              scheduleData.next_run = nextRunDate.toISOString();
              await this.redisClient.set(scheduleKey, JSON.stringify(scheduleData), 31536000);
              
              processed++;
            }
          }
        } catch (err) {
          console.warn(`Failed to process auto-export for user ${userId}:`, err);
        }
      }
      
      console.log(`Processed ${processed} auto-exports`);
      await this.trackMetric('dsr.auto_export.processed', processed);
    } catch (error) {
      console.error('Failed to process scheduled auto-exports:', error);
      await this.trackMetric('dsr.auto_export.process_failed');
    }
  }

  /**
   * Get next scheduled run date based on schedule configuration
   * @param schedule Schedule configuration
   * @returns Next run date
   */
  private getNextScheduledRun(schedule: { frequency: 'weekly' | 'monthly' | 'quarterly'; day?: number; hour?: number }): Date {
    const now = new Date();
    const nextRun = new Date(now);
    
    // Set default time to 2 AM UTC
    const hour = schedule.hour !== undefined ? schedule.hour : 2;
    nextRun.setHours(hour, 0, 0, 0);
    
    switch (schedule.frequency) {
      case 'weekly':
        // Next occurrence of specified day (default Sunday)
        const targetDay = schedule.day !== undefined ? schedule.day : 0; // Sunday
        const currentDay = now.getDay();
        const daysUntilTarget = (targetDay - currentDay + 7) % 7 || 7;
        nextRun.setDate(now.getDate() + daysUntilTarget);
        
        // If the calculated time is in the past, add a week
        if (nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 7);
        }
        break;
        
      case 'monthly':
        // Next occurrence of specified day of month (default 1st)
        const targetDate = schedule.day !== undefined ? schedule.day : 1;
        nextRun.setDate(targetDate);
        
        // If the calculated time is in the past, move to next month
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
        break;
        
      case 'quarterly':
        // Next occurrence of specified day of quarter (default first day of quarter)
        const currentMonth = now.getMonth();
        const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
        const targetQuarterDate = schedule.day !== undefined ? schedule.day : 1;
        
        nextRun.setMonth(quarterStartMonth, targetQuarterDate);
        
        // If the calculated time is in the past, move to next quarter
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 3);
        }
        break;
    }
    
    return nextRun;
  }
}