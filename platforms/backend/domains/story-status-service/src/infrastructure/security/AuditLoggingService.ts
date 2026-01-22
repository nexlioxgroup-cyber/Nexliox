import { Story } from '../../domain/models/Story';
import { Draft } from '../../domain/models/Draft';
import logger from '../observability/logging';

export class AuditLoggingService {
  constructor() {
    // Simple constructor without base audit service
  }

  async logStoryCreated(story: Story, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Story created', {
        action: 'story_created',
        resourceType: 'story',
        service: 'story-status-service',
        userId,
        resourceId: story.id,
        details: {
          storyType: story.type,
          mediaCount: story.mediaRefs?.length || 0,
          visibility: story.visibility,
          interactiveElementsCount: story.interactiveElements?.length || 0
        },
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log story creation', { error, storyId: story.id, userId });
    }
  }

  async logStoryViewed(storyId: string, userId: string, viewSeconds: number, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Story viewed', {
        action: 'story_viewed',
        resourceType: 'story',
        service: 'story-status-service',
        userId,
        resourceId: storyId,
        details: { viewSeconds },
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log story view', { error, storyId, userId });
    }
  }

  async logStoryDeleted(storyId: string, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Story deleted', {
        action: 'story_deleted',
        resourceType: 'story',
        service: 'story-status-service',
        userId,
        resourceId: storyId,
        details: undefined,
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log story deletion', { error, storyId, userId });
    }
  }

  async logStoryBlocked(storyId: string, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Story blocked', {
        action: 'story_blocked',
        resourceType: 'story',
        service: 'story-status-service',
        userId,
        resourceId: storyId,
        details: undefined,
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log story blocking', { error, storyId, userId });
    }
  }

  async logStoryUnblocked(storyId: string, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Story unblocked', {
        action: 'story_unblocked',
        resourceType: 'story',
        service: 'story-status-service',
        userId,
        resourceId: storyId,
        details: undefined,
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log story unblocking', { error, storyId, userId });
    }
  }

  async logDraftCreated(draft: Draft, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Draft created', {
        action: 'draft_created',
        resourceType: 'draft',
        service: 'story-status-service',
        userId,
        resourceId: draft.id,
        details: {
          version: draft.version,
          specKeys: draft.spec ? Object.keys(draft.spec) : []
        },
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log draft creation', { error, draftId: draft.id, userId });
    }
  }

  async logDraftUpdated(draft: Draft, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Draft updated', {
        action: 'draft_updated',
        resourceType: 'draft',
        service: 'story-status-service',
        userId,
        resourceId: draft.id,
        details: {
          version: draft.version,
          specKeys: draft.spec ? Object.keys(draft.spec) : []
        },
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log draft update', { error, draftId: draft.id, userId });
    }
  }

  async logDraftDeleted(draftId: string, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Draft deleted', {
        action: 'draft_deleted',
        resourceType: 'draft',
        service: 'story-status-service',
        userId,
        resourceId: draftId,
        details: undefined,
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log draft deletion', { error, draftId, userId });
    }
  }

  async logTemplateCreated(templateId: string, userId: string, isPublic: boolean, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Template created', {
        action: 'template_created',
        resourceType: 'template',
        service: 'story-status-service',
        userId,
        resourceId: templateId,
        details: { isPublic },
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log template creation', { error, templateId, userId });
    }
  }

  async logTemplateUsed(templateId: string, userId: string, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Template used', {
        action: 'template_used',
        resourceType: 'template',
        service: 'story-status-service',
        userId,
        resourceId: templateId,
        details: undefined,
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log template usage', { error, templateId, userId });
    }
  }

  async logAssetUploaded(assetId: string, userId: string, assetType: string, fileSize: number, ipAddress?: string, userAgent?: string): Promise<void> {
    try {
      logger.info('Asset uploaded', {
        action: 'asset_uploaded',
        resourceType: 'asset',
        service: 'story-status-service',
        userId,
        resourceId: assetId,
        details: { assetType, fileSize },
        ipAddress,
        userAgent,
        severity: 'info'
      });
    } catch (error) {
      logger.error('Failed to log asset upload', { error, assetId, userId });
    }
  }

  async logSecurityEvent(eventType: string, userId: string, details?: any, ipAddress?: string, userAgent?: string, severity: 'info' | 'warn' | 'error' = 'info'): Promise<void> {
    try {
      logger.info('Security event', {
        action: eventType,
        resourceType: 'security',
        service: 'story-status-service',
        userId,
        resourceId: undefined,
        details,
        ipAddress,
        userAgent,
        severity
      });
    } catch (error) {
      logger.error('Failed to log security event', { error, eventType, userId });
    }
  }

  async getAuditLogsByUserId(userId: string): Promise<any[]> {
    try {
      logger.info('Retrieving audit logs by user ID', { userId });
      // In a real implementation, this would query the audit log database
      return [];
    } catch (error) {
      logger.error('Failed to retrieve audit logs by user ID', { error, userId });
      throw error;
    }
  }

  async getAuditLogsByAction(action: string): Promise<any[]> {
    try {
      logger.info('Retrieving audit logs by action', { action });
      // In a real implementation, this would query the audit log database
      return [];
    } catch (error) {
      logger.error('Failed to retrieve audit logs by action', { error, action });
      throw error;
    }
  }

  async cleanupOldLogs(retentionDays: number): Promise<number> {
    try {
      logger.info('Cleaning up audit logs', { retentionDays });
      // In a real implementation, this would delete old audit logs from the database
      return 0;
    } catch (error) {
      logger.error('Failed to cleanup audit logs', { error, retentionDays });
      throw error;
    }
  }
}