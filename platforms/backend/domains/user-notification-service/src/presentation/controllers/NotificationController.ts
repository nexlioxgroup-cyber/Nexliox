import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { NotificationService } from '../../application/services/NotificationService';
import { Notification, NotificationType, NotificationStatus } from '../../domain/models/Notification';
import { NotificationTemplate } from '../../domain/models/NotificationTemplate';
import { RBACService, UserRole, Permission } from '../../infrastructure/services/RBACService';
import {
  SendNotificationSchema,
  UpdateNotificationPreferencesSchema,
  CreateTemplateSchema,
  SendTemplatedNotificationSchema,
  ProcessDSRSchema,
  validateRequest,
  getValidationErrors
} from '../schemas/NotificationSchemas';
import {
  createSuccessResponse,
  createErrorResponse,
  createPaginatedResponse,
  ErrorCode
} from '../utils/ApiResponseEnvelope';

interface SendNotificationRequest {
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  priority?: number;
  scheduledAt?: Date;
  deviceId?: string;
  deviceType?: string;
  metadata?: Record<string, any>;
  dedupeKey?: string;
}

interface UpdateNotificationPreferencesRequest {
  pushEnabled?: boolean;
  emailEnabled?: boolean;
  smsEnabled?: boolean;
  categories?: string[];
}

interface CreateTemplateRequest {
  name: string;
  type: NotificationTemplate['type'];
  subject?: string;
  content: string;
  variables?: string[];
}

interface SendTemplatedNotificationRequest {
  templateId: string;
  variables: Record<string, any>;
  userId?: string;
  deviceId?: string;
  deviceType?: string;
}

interface ProcessDSRRequest {
  type: 'export' | 'correction' | 'deletion';
  reason: string;
  corrections?: {
    preferences?: UpdateNotificationPreferencesRequest;
    notifications?: string[];
  };
}

// Define JwtPayload interface to match the one in server.ts
interface JwtPayload {
  userId: string;
  userType: 'standard' | 'creator' | 'business';
  deviceId?: string;
  deviceType?: string;
}

export class NotificationController {
  private notificationService: NotificationService;
  private rbacService: RBACService;

  constructor(notificationService: NotificationService) {
    this.notificationService = notificationService;
    this.rbacService = new RBACService(); // In a real implementation, this would be injected
  }

  async registerRoutes(app: FastifyInstance): Promise<void> {
    // Health check
    app.get('/health', async () => {
      return { status: 'ok', service: 'user-notification' };
    });

    // Notification endpoints
    app.post('/notifications', this.sendNotification.bind(this));
    app.get('/notifications', this.getNotifications.bind(this));
    app.get('/notifications/:id', this.getNotificationById.bind(this));
    app.put('/notifications/:id/read', this.markAsRead.bind(this));
    app.delete('/notifications/:id', this.deleteNotification.bind(this));

    // Preference endpoints
    app.get('/notifications/preferences', this.getPreferences.bind(this));
    app.put('/notifications/preferences', this.updatePreferences.bind(this));

    // Template endpoints
    app.post('/notifications/templates', this.createTemplate.bind(this));
    app.get('/notifications/templates', this.getTemplates.bind(this));
    app.get('/notifications/templates/:id', this.getTemplateById.bind(this));
    app.put('/notifications/templates/:id', this.updateTemplate.bind(this));
    app.delete('/notifications/templates/:id', this.deleteTemplate.bind(this));
    app.post('/notifications/templates/send', this.sendTemplatedNotification.bind(this));

    // Functional requirement endpoints
    // FR-SR6 - Ping Moments
    app.post('/notifications/ping-moments', this.sendPingMomentNotification.bind(this));
    
    // FR-RS2 - Pop-Up Debate Rooms
    app.post('/notifications/debate-rooms', this.sendDebateRoomNotification.bind(this));
    
    // FR-RS4 - Skill-Swap Corners
    app.post('/notifications/skill-swap', this.sendSkillSwapNotification.bind(this));
    
    // FR-RS5 - Local Hangouts
    app.post('/notifications/hangouts', this.sendLocalHangoutNotification.bind(this));
    
    // FR-NE4 - Surprise Events
    app.post('/notifications/surprise-events', this.sendSurpriseEventNotification.bind(this));

    // DSR endpoints
    app.post('/dsr/request', this.processDSR.bind(this));
    app.post('/dsr/export', this.exportUserData.bind(this));
    app.post('/dsr/correct', this.correctUserData.bind(this));
    app.post('/dsr/delete', this.deleteUserData.bind(this));
  }

  private async sendNotification(request: FastifyRequest<{ Body: SendNotificationRequest }>, reply: FastifyReply): Promise<void> {
    try {
      // Validate request body against schema
      const { error, value } = validateRequest(request.body, SendNotificationSchema);
      if (error) {
        const errors = getValidationErrors(error);
        reply.status(400).send(
          createErrorResponse(
            ErrorCode.INVALID_REQUEST,
            'Validation failed',
            { errors }
          )
        );
        return;
      }

      // Extract user context from JWT token (assuming it's attached by middleware)
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);

      // Check authorization
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(
          createErrorResponse(
            ErrorCode.FORBIDDEN,
            'Insufficient permissions to send notifications'
          )
        );
        return;
      }

      const notification = await this.notificationService.sendNotification(
        value.userId,
        value.type,
        value.title,
        value.content,
        value.priority,
        value.scheduledAt,
        value.deviceId,
        value.deviceType,
        value.dedupeKey,
        jwtPayload.userType || 'standard'
      );
      
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      if (error.message && error.message.includes('Duplicate')) {
        reply.status(409).send(
          createErrorResponse(
            ErrorCode.DUPLICATE_NOTIFICATION,
            error.message
          )
        );
      } else if (error.message && error.message.includes('Rate limit')) {
        reply.status(429).send(
          createErrorResponse(
            ErrorCode.RATE_LIMIT_EXCEEDED,
            error.message
          )
        );
      } else if (error.message && error.message.includes('disabled')) {
        reply.status(400).send(
          createErrorResponse(
            ErrorCode.USER_PREFERENCES_DISABLED,
            error.message
          )
        );
      } else {
        request.log.error({
          err: error,
          userId: ((request as any).user as any)?.userId
        }, 'Failed to send notification');
        reply.status(500).send(
          createErrorResponse(
            ErrorCode.INTERNAL_ERROR,
            'Failed to send notification'
          )
        );
      }
    }
  }

  private async getNotifications(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'read_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const { userId, page = 1, limit = 20 } = request.query as { userId?: string; page?: number; limit?: number };
      const notifications = await this.notificationService.getNotificationsByUserId(userId || jwtPayload.userId);
      reply.send(createPaginatedResponse(notifications, page, limit, notifications.length));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to retrieve notifications'));
    }
  }

  private async getNotificationById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'read_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const notification = await this.notificationService.getNotificationById(request.params.id);
      if (!notification) {
        reply.status(404).send(createErrorResponse(ErrorCode.NOT_FOUND, 'Notification not found'));
        return;
      }
      reply.send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to retrieve notification'));
    }
  }

  private async markAsRead(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'notification_update' as Permission)) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const notification = await this.notificationService.markNotificationAsRead(request.params.id);
      if (!notification) {
        reply.status(404).send(createErrorResponse(ErrorCode.NOT_FOUND, 'Notification not found'));
        return;
      }
      reply.send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to mark as read'));
    }
  }

  private async deleteNotification(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'notification_delete' as Permission)) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      await this.notificationService.deleteNotification(request.params.id);
      reply.send(createSuccessResponse({ id: request.params.id, message: 'Deleted' }));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to delete'));
    }
  }

  private async getPreferences(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'preferences_manage' as Permission)) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const preferences = await this.notificationService.getNotificationPreferences(jwtPayload.userId);
      reply.send(createSuccessResponse(preferences));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to retrieve'));
    }
  }

  private async updatePreferences(request: FastifyRequest<{ Body: UpdateNotificationPreferencesRequest }>, reply: FastifyReply): Promise<void> {
    try {
      const { error, value } = validateRequest(request.body, UpdateNotificationPreferencesSchema);
      if (error) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, 'Validation failed', { errors: getValidationErrors(error) }));
        return;
      }
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'preferences_manage' as Permission)) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const preferences = await this.notificationService.updateNotificationPreferences(jwtPayload.userId, value);
      reply.send(createSuccessResponse(preferences));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to update'));
    }
  }

  private async createTemplate(request: FastifyRequest<{ Body: CreateTemplateRequest }>, reply: FastifyReply): Promise<void> {
    try {
      const { error, value } = validateRequest(request.body, CreateTemplateSchema);
      if (error) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, 'Validation failed', { errors: getValidationErrors(error) }));
        return;
      }
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'create_template')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const template = await this.notificationService.createNotificationTemplate(value.name, value.type, value.content, value.subject);
      reply.status(201).send(createSuccessResponse(template));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to create'));
    }
  }

  private async getTemplates(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'manage_template')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const templates = await this.notificationService.getAllNotificationTemplates();
      reply.send(createPaginatedResponse(templates, 1, 20, templates.length));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to retrieve'));
    }
  }

  private async getTemplateById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'manage_template')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const template = await this.notificationService.getNotificationTemplateById(request.params.id);
      if (!template) {
        reply.status(404).send(createErrorResponse(ErrorCode.NOT_FOUND, 'Template not found'));
        return;
      }
      reply.send(createSuccessResponse(template));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to retrieve'));
    }
  }

  private async updateTemplate(request: FastifyRequest<{ Params: { id: string }; Body: CreateTemplateRequest }>, reply: FastifyReply): Promise<void> {
    try {
      const { error, value } = validateRequest(request.body, CreateTemplateSchema);
      if (error) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, 'Validation failed', { errors: getValidationErrors(error) }));
        return;
      }
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'manage_template')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const template = await this.notificationService.updateNotificationTemplate(request.params.id, value);
      if (!template) {
        reply.status(404).send(createErrorResponse(ErrorCode.NOT_FOUND, 'Template not found'));
        return;
      }
      reply.send(createSuccessResponse(template));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to update'));
    }
  }

  private async deleteTemplate(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'manage_template')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      await this.notificationService.deleteNotificationTemplate(request.params.id);
      reply.send(createSuccessResponse({ id: request.params.id, message: 'Deleted' }));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to delete'));
    }
  }

  private async sendTemplatedNotification(request: FastifyRequest<{ Body: SendTemplatedNotificationRequest }>, reply: FastifyReply): Promise<void> {
    try {
      const { error, value } = validateRequest(request.body, SendTemplatedNotificationSchema);
      if (error) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, 'Validation failed', { errors: getValidationErrors(error) }));
        return;
      }
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const notification = await this.notificationService.sendTemplatedNotification(value.userId || jwtPayload.userId, value.templateId, value.variables as Record<string, string>, value.deviceId, value.deviceType, undefined, jwtPayload.userType || 'standard');
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to send'));
    }
  }

  private async processDSR(request: FastifyRequest<{ Body: ProcessDSRRequest }>, reply: FastifyReply): Promise<void> {
    try {
      const { error, value } = validateRequest(request.body, ProcessDSRSchema);
      if (error) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, 'Validation failed', { errors: getValidationErrors(error) }));
        return;
      }
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'process_dsr')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      let dsrType: 'export' | 'delete' | 'correct' = 'export';
      if (value.type === 'export') dsrType = 'export';
      else if (value.type === 'deletion') dsrType = 'delete';
      else if (value.type === 'correction') dsrType = 'correct';
      const dsrRequest = await this.notificationService.createDSRRequest(jwtPayload.userId, dsrType, value.reason);
      reply.status(201).send(createSuccessResponse(dsrRequest));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to process'));
    }
  }

  private async exportUserData(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'process_dsr')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const exportData = await this.notificationService.processDSRExportRequest(jwtPayload.userId);
      reply.send(createSuccessResponse(exportData));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to export'));
    }
  }

  private async correctUserData(request: FastifyRequest<{ Body: ProcessDSRRequest['corrections'] }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'process_dsr')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const success = await this.notificationService.processDSRCorrectionRequest(jwtPayload.userId, request.body || {});
      reply.send(createSuccessResponse({ success }));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to correct'));
    }
  }

  private async deleteUserData(request: FastifyRequest<{ Body: { reason: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'process_dsr')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      const success = await this.notificationService.processDSRDeletionRequest(jwtPayload.userId, request.body.reason);
      reply.send(createSuccessResponse({ success }));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to delete'));
    }
  }
  
  // Functional Requirements Implementation
  
  private async sendPingMomentNotification(request: FastifyRequest<{ Body: { userId: string, momentType: string, senderId: string, message?: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      
      const { userId, momentType, senderId, message } = request.body;
      
      // Validate momentType to ensure it matches expected values
      const validMomentTypes = ['happy', 'excited', 'sad', 'angry', 'surprised', 'love', 'care', 'celebrate', 'support', 'thoughts'] as const;
      
      if (!validMomentTypes.includes(momentType as any)) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, `Invalid momentType: ${momentType}`));
        return;
      }
      
      const notification = await this.notificationService.sendPingMomentNotification(userId, momentType as 'happy' | 'excited' | 'sad' | 'angry' | 'surprised' | 'love' | 'care' | 'celebrate' | 'support' | 'thoughts', senderId, message);
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to send ping moment notification'));
    }
  }
  
  private async sendDebateRoomNotification(request: FastifyRequest<{ Body: { userId: string, debateRoomId: string, activityType: string, title: string, content: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      
      const { userId, debateRoomId, activityType, title, content } = request.body;
      
      // Validate activityType to ensure it matches expected values
      const validActivityTypes = ['created', 'joined', 'started', 'ended', 'invitation', 'reminder'] as const;
      
      if (!validActivityTypes.includes(activityType as any)) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, `Invalid activityType: ${activityType}`));
        return;
      }
      
      const notification = await this.notificationService.sendDebateRoomNotification(userId, debateRoomId, activityType as 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder', title, content);
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to send debate room notification'));
    }
  }
  
  private async sendSkillSwapNotification(request: FastifyRequest<{ Body: { userId: string, skillSwapId: string, activityType: string, title: string, content: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      
      const { userId, skillSwapId, activityType, title, content } = request.body;
      
      // Validate activityType to ensure it matches expected values
      const validActivityTypes = ['created', 'joined', 'started', 'ended', 'invitation', 'reminder'] as const;
      
      if (!validActivityTypes.includes(activityType as any)) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, `Invalid activityType: ${activityType}`));
        return;
      }
      
      const notification = await this.notificationService.sendSkillSwapNotification(userId, skillSwapId, activityType as 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder', title, content);
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to send skill swap notification'));
    }
  }
  
  private async sendLocalHangoutNotification(request: FastifyRequest<{ Body: { userId: string, hangoutId: string, activityType: string, title: string, content: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      
      const { userId, hangoutId, activityType, title, content } = request.body;
      
      // Validate activityType to ensure it matches expected values
      const validActivityTypes = ['created', 'joined', 'started', 'ended', 'invitation', 'reminder', 'nearby'] as const;
      
      if (!validActivityTypes.includes(activityType as any)) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, `Invalid activityType: ${activityType}`));
        return;
      }
      
      const notification = await this.notificationService.sendLocalHangoutNotification(userId, hangoutId, activityType as 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder' | 'nearby', title, content);
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to send local hangout notification'));
    }
  }
  
  private async sendSurpriseEventNotification(request: FastifyRequest<{ Body: { userId: string, eventId: string, eventType: string, title: string, content: string } }>, reply: FastifyReply): Promise<void> {
    try {
      const jwtPayload = (request as any).user as JwtPayload;
      const userContext = this.rbacService.createUserContext(jwtPayload);
      if (!this.rbacService.authorize(userContext, 'send_notification')) {
        reply.status(403).send(createErrorResponse(ErrorCode.FORBIDDEN, 'Insufficient permissions'));
        return;
      }
      
      const { userId, eventId, eventType, title, content } = request.body;
      
      // Validate eventType to ensure it matches expected values
      const validEventTypes = ['created', 'started', 'invitation', 'reminder', 'exclusive'] as const;
      
      if (!validEventTypes.includes(eventType as any)) {
        reply.status(400).send(createErrorResponse(ErrorCode.INVALID_REQUEST, `Invalid eventType: ${eventType}`));
        return;
      }
      
      const notification = await this.notificationService.sendSurpriseEventNotification(userId, eventId, eventType as 'created' | 'started' | 'invitation' | 'reminder' | 'exclusive', title, content);
      reply.status(201).send(createSuccessResponse(notification));
    } catch (error: any) {
      request.log.error(error, 'Error occurred');
      reply.status(500).send(createErrorResponse(ErrorCode.INTERNAL_ERROR, 'Failed to send surprise event notification'));
    }
  }
}