import { NotificationService } from './NotificationService';
import { Notification, NotificationStatus, NotificationType } from '../../domain/models/Notification';
import { NotificationPreference } from '../../domain/models/NotificationPreference';
import { NotificationTemplate, TemplateType } from '../../domain/models/NotificationTemplate';

import { NotificationRepository } from '../../domain/repositories/NotificationRepository';
import { NotificationPreferenceRepository } from '../../domain/repositories/NotificationPreferenceRepository';
import { NotificationTemplateRepository } from '../../domain/repositories/NotificationTemplateRepository';
import { PushNotificationService } from '../../infrastructure/services/PushNotificationService';
import { DeduplicationService } from '../../infrastructure/services/DeduplicationService';
import { RateLimitingService } from '../../infrastructure/services/RateLimitingService';
import { DigestService } from '../../infrastructure/services/DigestService';
import { DoNotDisturbService } from '../../infrastructure/services/DoNotDisturbService';
import { AuditLoggingService } from '../../infrastructure/services/AuditLoggingService';
import { DSRService, DSRRequest } from '../../infrastructure/services/DSRService';
import { KafkaService } from '../../infrastructure/services/KafkaService';

export class NotificationServiceImpl implements NotificationService {
  private pushNotificationService: PushNotificationService;
  private deduplicationService: DeduplicationService;
  private rateLimitingService: RateLimitingService;
  private digestService: DigestService;
  private dndService: DoNotDisturbService;
  private auditLoggingService: AuditLoggingService;
  private dsrService: DSRService;
  private kafkaService: KafkaService;

  constructor(
    private notificationRepository: NotificationRepository,
    private preferenceRepository: NotificationPreferenceRepository,
    private templateRepository: NotificationTemplateRepository
  ) {
    this.pushNotificationService = new PushNotificationService();
    this.deduplicationService = new DeduplicationService();
    this.rateLimitingService = new RateLimitingService();
    this.digestService = new DigestService(this);
    this.dndService = new DoNotDisturbService();
    this.auditLoggingService = new AuditLoggingService();
    this.dsrService = new DSRService(notificationRepository, preferenceRepository);
    this.kafkaService = new KafkaService();
  }

  // Notification management
  async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    content: string,
    priority: number = 0,
    scheduledAt?: Date,
    deviceId?: string,
    deviceType?: string,
    dedupeKey?: string,
    userType: 'standard' | 'creator' | 'business' = 'standard'
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!type || !Object.values(NotificationType).includes(type)) {
      throw new Error('Valid notification type is required');
    }
    
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      throw new Error('Title is required and must be a non-empty string');
    }
    
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('Content is required and must be a non-empty string');
    }
    
    // Check rate limit
    const rateLimitResult = await this.rateLimitingService.applyUserTypeRateLimit(userId, userType);
    if (!rateLimitResult.isAllowed) {
      throw new Error(`Rate limit exceeded. Try again later. Limit: ${rateLimitResult.limit} per hour.`);
    }
    
    // Check for flooding
    const isFlooding = await this.rateLimitingService.isFlooding(userId);
    if (isFlooding) {
      // If flooding, add to digest instead of sending immediately
      const tempNotification: Notification = {
        id: 'temp-' + Date.now(),
        userId,
        type,
        title,
        content,
        status: NotificationStatus.PENDING,
        priority,
        scheduledAt,
        deviceId,
        deviceType,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await this.digestService.addToDigest(userId, tempNotification);
      throw new Error('Too many notifications sent in a short period. Notifications will be sent as a digest.');
    }
    
    // Check if we should use digest mode
    const useDigestMode = await this.digestService.shouldUseDigestMode(userId, type);
    if (useDigestMode) {
      // Add to digest instead of sending immediately
      const tempNotification: Notification = {
        id: 'temp-' + Date.now(),
        userId,
        type,
        title,
        content,
        status: NotificationStatus.PENDING,
        priority,
        scheduledAt,
        deviceId,
        deviceType,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await this.digestService.addToDigest(userId, tempNotification);
      throw new Error('Notifications are being sent as a digest to reduce frequency.');
    }
    
    // Check for duplicates
    const isDuplicate = await this.deduplicationService.isDuplicate(
      userId,
      type,
      dedupeKey
    );
    
    if (isDuplicate) {
      throw new Error('Duplicate notification detected');
    }
    
    // Check user preferences including DND settings
    const preferences = await this.preferenceRepository.findByUserId(userId);
    if (preferences) {
      // Check if user has enabled this type of notification
      let isEnabled = true;
      switch (type) {
        case NotificationType.PUSH:
          isEnabled = preferences.pushEnabled;
          break;
        case NotificationType.EMAIL:
          isEnabled = preferences.emailEnabled;
          break;
        case NotificationType.SMS:
          isEnabled = preferences.smsEnabled;
          break;
      }
      
      if (!isEnabled) {
        throw new Error(`User has disabled ${type} notifications`);
      }
      
      // Check DND settings
      if (preferences.metadata?.dndWindows) {
        const dndResult = this.dndService.shouldDelayNotification(
          userId,
          preferences.metadata.dndWindows,
          preferences.metadata.dndDelayPreference || 'next_available'
        );
        
        if (dndResult.shouldDelay) {
          if (!dndResult.delayUntil) {
            // Discard the notification
            throw new Error('Notification discarded due to DND settings');
          } else {
            // Reschedule the notification
            scheduledAt = dndResult.delayUntil;
          }
        }
      }
    }
    
    // Create notification
    const notification = await this.notificationRepository.create({
      userId,
      type,
      title,
      content,
      status: NotificationStatus.PENDING,
      priority,
      scheduledAt,
      deviceId,
      deviceType
    });
    
    // Log notification creation
    await this.auditLoggingService.logNotificationCreated(notification);
    
    // Send notification event to Kafka
    try {
      await this.kafkaService.sendNotificationEvent(notification);
    } catch (error) {
      console.error('Failed to send notification event to Kafka:', error);
    }
    
    // Mark as processed to prevent duplicates
    await this.deduplicationService.markAsProcessed(
      userId,
      type,
      dedupeKey
    );
    
    // Send push notification if type is PUSH and not scheduled for later
    if (type === NotificationType.PUSH && !scheduledAt) {
      try {
        await this.pushNotificationService.sendPushNotification(userId, notification);
        // Update notification status to SENT
        const updatedNotification = await this.notificationRepository.markAsSent(notification.id);
        
        // Log successful delivery
        await this.auditLoggingService.logNotificationSuccess(notification.id, userId, 'push');
        
        return updatedNotification;
      } catch (error: any) {
        console.error('Failed to send push notification:', error);
        // Update notification status to FAILED
        await this.notificationRepository.update(notification.id, { status: NotificationStatus.FAILED });
        
        // Log failure
        await this.auditLoggingService.logNotificationFailure(notification.id, userId, error.message || 'Unknown error');
        
        throw error;
      }
    }
    
    return notification;
  }
  
  async getNotificationById(id: string): Promise<Notification | null> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Notification ID is required and must be a non-empty string');
    }
    
    return await this.notificationRepository.findById(id);
  }
  
  async getNotificationsByUserId(userId: string): Promise<Notification[]> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    return await this.notificationRepository.findByUserId(userId);
  }
  
  async getNotificationsByUserIdAndStatus(userId: string, status: NotificationStatus): Promise<Notification[]> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!status || !Object.values(NotificationStatus).includes(status)) {
      throw new Error('Valid notification status is required');
    }
    
    return await this.notificationRepository.findByUserIdAndStatus(userId, status);
  }
  
  async getNotificationsByUserIdAndDeviceId(userId: string, deviceId: string): Promise<Notification[]> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!deviceId || typeof deviceId !== 'string' || deviceId.trim().length === 0) {
      throw new Error('Device ID is required and must be a non-empty string');
    }
    
    return await this.notificationRepository.findByUserIdAndDeviceId(userId, deviceId);
  }
  
  async markNotificationAsRead(id: string): Promise<Notification> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Notification ID is required and must be a non-empty string');
    }
    
    // Get current notification status
    const currentNotification = await this.notificationRepository.findById(id);
    if (!currentNotification) {
      throw new Error('Notification not found');
    }
    
    // Update notification status
    const updatedNotification = await this.notificationRepository.markAsRead(id);
    
    // Log status change
    await this.auditLoggingService.logNotificationStatusChanged(
      id,
      updatedNotification.userId,
      currentNotification.status,
      updatedNotification.status
    );
    
    // Send notification event to Kafka
    try {
      await this.kafkaService.sendNotificationEvent(updatedNotification);
    } catch (error) {
      console.error('Failed to send notification event to Kafka:', error);
    }
    
    return updatedNotification;
  }
  
  async markNotificationAsSent(id: string): Promise<Notification> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Notification ID is required and must be a non-empty string');
    }
    
    // Get current notification status
    const currentNotification = await this.notificationRepository.findById(id);
    if (!currentNotification) {
      throw new Error('Notification not found');
    }
    
    // Update notification status
    const updatedNotification = await this.notificationRepository.markAsSent(id);
    
    // Log status change
    await this.auditLoggingService.logNotificationStatusChanged(
      id,
      updatedNotification.userId,
      currentNotification.status,
      updatedNotification.status
    );
    
    // Log successful delivery
    await this.auditLoggingService.logNotificationSuccess(id, updatedNotification.userId, 'email/sms');
    
    // Send notification event to Kafka
    try {
      await this.kafkaService.sendNotificationEvent(updatedNotification);
    } catch (error) {
      console.error('Failed to send notification event to Kafka:', error);
    }
    
    return updatedNotification;
  }
  
  async deleteNotification(id: string): Promise<void> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Notification ID is required and must be a non-empty string');
    }
    
    // Get notification for logging
    const notification = await this.notificationRepository.findById(id);
    if (!notification) {
      throw new Error('Notification not found');
    }
    
    // Delete notification
    await this.notificationRepository.delete(id);
    
    // Log deletion
    await this.auditLoggingService.logNotificationDeleted(id, notification.userId);
    
    // Send notification event to Kafka
    try {
      // Send a special event indicating the notification was deleted
      const deletedNotification = {
        ...notification,
        status: NotificationStatus.FAILED, // Use FAILED status to indicate deletion
        metadata: {
          ...notification.metadata,
          deleted: true
        }
      };
      await this.kafkaService.sendNotificationEvent(deletedNotification as Notification);
    } catch (error) {
      console.error('Failed to send notification deletion event to Kafka:', error);
    }
  }
  
  // Preference management
  async getNotificationPreferences(userId: string): Promise<NotificationPreference | null> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    return await this.preferenceRepository.findByUserId(userId);
  }
  
  async updateNotificationPreferences(
    userId: string,
    updates: Partial<Omit<NotificationPreference, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<NotificationPreference> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    // Check if preferences exist
    const existingPreferences = await this.preferenceRepository.findByUserId(userId);
    
    if (existingPreferences) {
      // Update existing preferences
      const updatedPreferences = await this.preferenceRepository.update(userId, updates);
      
      // Log preference change
      await this.auditLoggingService.logPreferenceChanged(userId, existingPreferences, updatedPreferences);
      
      // Send user activity event to Kafka
      try {
        await this.kafkaService.sendUserActivityEvent(userId, 'preference_updated', {
          updates
        });
      } catch (error) {
        console.error('Failed to send user activity event to Kafka:', error);
      }
      
      return updatedPreferences;
    } else {
      // Create new preferences
      const newPreferences = await this.preferenceRepository.create({
        userId,
        pushEnabled: updates.pushEnabled ?? true,
        emailEnabled: updates.emailEnabled ?? true,
        smsEnabled: updates.smsEnabled ?? true,
        metadata: updates.metadata
      });
      
      // Log preference creation
      await this.auditLoggingService.logPreferenceChanged(userId, null, newPreferences);
      
      // Send user activity event to Kafka
      try {
        await this.kafkaService.sendUserActivityEvent(userId, 'preference_created', {
          preferences: newPreferences
        });
      } catch (error) {
        console.error('Failed to send user activity event to Kafka:', error);
      }
      
      return newPreferences;
    }
  }
  
  // Template management
  async createNotificationTemplate(
    name: string,
    type: NotificationTemplate['type'],
    content: string,
    subject?: string
  ): Promise<NotificationTemplate> {
    // Validate inputs
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Template name is required and must be a non-empty string');
    }
    
    if (!type || !Object.values(TemplateType).includes(type)) {
      throw new Error('Valid template type is required');
    }
    
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      throw new Error('Template content is required and must be a non-empty string');
    }
    
    // Extract variables from content (simple implementation)
    const variableRegex = /\{\{(\w+)\}\}/g;
    const variables: string[] = [];
    let match;
    
    while ((match = variableRegex.exec(content)) !== null) {
      if (!variables.includes(match[1])) {
        variables.push(match[1]);
      }
    }
    
    // Create template
    const template = await this.templateRepository.create({
      name,
      type,
      subject,
      content,
      variables
    });
    
    // Log template creation
    await this.auditLoggingService.logTemplateCreated(template.id, 'system', template.name);
    
    // Send user activity event to Kafka
    try {
      await this.kafkaService.sendUserActivityEvent('system', 'template_created', {
        templateId: template.id,
        templateName: template.name
      });
    } catch (error) {
      console.error('Failed to send user activity event to Kafka:', error);
    }
    
    return template;
  }
  
  async getNotificationTemplateById(id: string): Promise<NotificationTemplate | null> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Template ID is required and must be a non-empty string');
    }
    
    return await this.templateRepository.findById(id);
  }
  
  async getNotificationTemplateByName(name: string): Promise<NotificationTemplate | null> {
    // Validate input
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Template name is required and must be a non-empty string');
    }
    
    return await this.templateRepository.findByName(name);
  }
  
  async getAllNotificationTemplates(): Promise<NotificationTemplate[]> {
    return await this.templateRepository.listAll();
  }
  
  async updateNotificationTemplate(
    id: string,
    updates: Partial<Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<NotificationTemplate | null> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Template ID is required and must be a non-empty string');
    }
    
    try {
      const updatedTemplate = await this.templateRepository.update(id, updates);
      
      // Log template update
      await this.auditLoggingService.logTemplateCreated(updatedTemplate.id, 'system', updatedTemplate.name + ' (updated)');
      
      // Send user activity event to Kafka
      try {
        await this.kafkaService.sendUserActivityEvent('system', 'template_updated', {
          templateId: updatedTemplate.id,
          templateName: updatedTemplate.name
        });
      } catch (error) {
        console.error('Failed to send user activity event to Kafka:', error);
      }
      
      return updatedTemplate;
    } catch (error: any) {
      if (error.message === 'Notification template not found') {
        return null;
      }
      throw error;
    }
  }
  
  async deleteNotificationTemplate(id: string): Promise<void> {
    // Validate input
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      throw new Error('Template ID is required and must be a non-empty string');
    }
    
    // Check if template exists
    const template = await this.templateRepository.findById(id);
    if (!template) {
      throw new Error('Notification template not found');
    }
    
    await this.templateRepository.delete(id);
    
    // Log template deletion
    await this.auditLoggingService.logTemplateDeleted(id, 'system', template.name);
    
    // Send user activity event to Kafka
    try {
      await this.kafkaService.sendUserActivityEvent('system', 'template_deleted', {
        templateId: id,
        templateName: template.name
      });
    } catch (error) {
      console.error('Failed to send user activity event to Kafka:', error);
    }
  }
  
  async sendTemplatedNotification(
    userId: string,
    templateId: string,
    variables: Record<string, any>,
    deviceId?: string,
    deviceType?: string,
    dedupeKey?: string,
    userType: 'standard' | 'creator' | 'business' = 'standard'
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!templateId || typeof templateId !== 'string' || templateId.trim().length === 0) {
      throw new Error('Template ID is required and must be a non-empty string');
    }
    
    if (!variables || typeof variables !== 'object') {
      throw new Error('Variables must be an object');
    }
    
    // Check rate limit
    const rateLimitResult = await this.rateLimitingService.applyUserTypeRateLimit(userId, userType);
    if (!rateLimitResult.isAllowed) {
      throw new Error(`Rate limit exceeded. Try again later. Limit: ${rateLimitResult.limit} per hour.`);
    }
    
    // Check for flooding
    const isFlooding = await this.rateLimitingService.isFlooding(userId);
    if (isFlooding) {
      throw new Error('Too many notifications sent in a short period. Please wait before sending more.');
    }
    
    // Check for duplicates
    const isDuplicate = await this.deduplicationService.isDuplicate(
      userId,
      'templated',
      dedupeKey
    );
    
    if (isDuplicate) {
      throw new Error('Duplicate templated notification detected');
    }
    
    // Get template
    const template = await this.templateRepository.findById(templateId);
    if (!template) {
      throw new Error('Template not found');
    }
    
    // Validate required variables
    for (const variable of template.variables) {
      if (!(variable in variables)) {
        throw new Error(`Missing required variable: ${variable}`);
      }
    }
    
    // Replace variables in content
    let content = template.content;
    for (const [key, value] of Object.entries(variables)) {
      content = content.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value));
    }
    
    // Replace variables in subject if it exists
    let subject = template.subject;
    if (subject) {
      for (const [key, value] of Object.entries(variables)) {
        subject = subject.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), String(value));
      }
    }
    
    // Send notification
    const notification = await this.sendNotification(
      userId,
      NotificationType.EMAIL, // Default to email for templated notifications
      subject || template.name,
      content,
      0, // Default priority
      undefined, // No scheduled time
      deviceId,
      deviceType,
      dedupeKey,
      userType
    );
    
    return notification;
  }
  
  // DSR (Data Subject Request) management
  async createDSRRequest(
    userId: string,
    type: 'export' | 'delete' | 'correct',
    reason?: string
  ): Promise<DSRRequest> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    // Send user activity event to Kafka
    try {
      await this.kafkaService.sendUserActivityEvent(userId, 'dsr_request_created', {
        type,
        reason
      });
    } catch (error) {
      console.error('Failed to send user activity event to Kafka:', error);
    }
    
    return await this.dsrService.createDSRRequest(userId, type, reason);
  }
  
  async processDSRExportRequest(userId: string): Promise<any> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    const dsrRequest = await this.dsrService.createDSRRequest(userId, 'export');
    
    // Send user activity event to Kafka
    try {
      await this.kafkaService.sendUserActivityEvent(userId, 'dsr_export_processed', {
        requestId: dsrRequest.id
      });
    } catch (error) {
      console.error('Failed to send user activity event to Kafka:', error);
    }
    
    return await this.dsrService.processExportRequest(dsrRequest);
  }
  
  async processDSRDeletionRequest(userId: string, reason?: string): Promise<boolean> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    const dsrRequest = await this.dsrService.createDSRRequest(userId, 'delete', reason);
    
    // Send user activity event to Kafka
    try {
      await this.kafkaService.sendUserActivityEvent(userId, 'dsr_deletion_processed', {
        requestId: dsrRequest.id,
        reason
      });
    } catch (error) {
      console.error('Failed to send user activity event to Kafka:', error);
    }
    
    return await this.dsrService.processDeletionRequest(dsrRequest);
  }
  
  async processDSRCorrectionRequest(userId: string, corrections: Partial<any>): Promise<boolean> {
    // Validate input
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    const dsrRequest = await this.dsrService.createDSRRequest(userId, 'correct');
    
    // Send user activity event to Kafka
    try {
      await this.kafkaService.sendUserActivityEvent(userId, 'dsr_correction_processed', {
        requestId: dsrRequest.id,
        corrections
      });
    } catch (error) {
      console.error('Failed to send user activity event to Kafka:', error);
    }
    
    return await this.dsrService.processCorrectionRequest(dsrRequest, corrections);
  }
  
  // Functional Requirements Implementation
  
  async sendPingMomentNotification(
    userId: string,
    momentType: 'happy' | 'excited' | 'sad' | 'angry' | 'surprised' | 'love' | 'care' | 'celebrate' | 'support' | 'thoughts',
    senderId: string,
    message?: string
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!senderId || typeof senderId !== 'string' || senderId.trim().length === 0) {
      throw new Error('Sender ID is required and must be a non-empty string');
    }
    
    // Create appropriate title and content based on moment type
    let title: string;
    let content: string;
    
    switch (momentType) {
      case 'happy':
        title = 'Someone sent you a happy moment!';
        content = message || `${senderId} shared a happy moment with you.`;
        break;
      case 'excited':
        title = 'Someone sent you an excited moment!';
        content = message || `${senderId} shared an excited moment with you.`;
        break;
      case 'sad':
        title = 'Someone sent you a caring moment!';
        content = message || `${senderId} shared a caring moment with you.`;
        break;
      case 'angry':
        title = 'Someone sent you a supportive moment!';
        content = message || `${senderId} shared a supportive moment with you.`;
        break;
      case 'surprised':
        title = 'Someone sent you a surprised moment!';
        content = message || `${senderId} shared a surprised moment with you.`;
        break;
      case 'love':
        title = 'Someone sent you a love moment!';
        content = message || `${senderId} sent you some love.`;
        break;
      case 'care':
        title = 'Someone sent you a care moment!';
        content = message || `${senderId} cares about you.`;
        break;
      case 'celebrate':
        title = 'Someone wants to celebrate with you!';
        content = message || `${senderId} wants to celebrate with you.`;
        break;
      case 'support':
        title = 'Someone sent you support!';
        content = message || `${senderId} is supporting you.`;
        break;
      case 'thoughts':
        title = 'Someone is thinking of you!';
        content = message || `${senderId} is thinking of you.`;
        break;
      default:
        throw new Error(`Invalid moment type: ${momentType}`);
    }
    
    // Send notification
    return await this.sendNotification(
      userId,
      NotificationType.PING_MOMENTS,
      title,
      content,
      1, // Higher priority for emotional signals
      undefined,
      undefined,
      undefined,
      `ping_moment_${momentType}_${Date.now()}`,
      'standard'
    );
  }
  
  async sendDebateRoomNotification(
    userId: string,
    debateRoomId: string,
    activityType: 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder',
    title: string,
    content: string
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!debateRoomId || typeof debateRoomId !== 'string' || debateRoomId.trim().length === 0) {
      throw new Error('Debate room ID is required and must be a non-empty string');
    }
    
    // Add metadata for debate room notifications
    const metadata = {
      debateRoomId,
      activityType,
      timestamp: new Date().toISOString()
    };
    
    // Set priority based on activity type
    let priority = 0;
    if (activityType === 'invitation' || activityType === 'started' || activityType === 'reminder') {
      priority = 2; // Higher priority for invitations and reminders
    }
    
    // Send notification
    return await this.sendNotification(
      userId,
      NotificationType.DEBATE_ROOMS,
      title,
      content,
      priority,
      undefined,
      undefined,
      undefined,
      `debate_room_${activityType}_${debateRoomId}_${Date.now()}`,
      'standard'
    );
  }
  
  async sendSkillSwapNotification(
    userId: string,
    skillSwapId: string,
    activityType: 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder',
    title: string,
    content: string
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!skillSwapId || typeof skillSwapId !== 'string' || skillSwapId.trim().length === 0) {
      throw new Error('Skill swap ID is required and must be a non-empty string');
    }
    
    // Add metadata for skill swap notifications
    const metadata = {
      skillSwapId,
      activityType,
      timestamp: new Date().toISOString()
    };
    
    // Set priority based on activity type
    let priority = 0;
    if (activityType === 'invitation' || activityType === 'started' || activityType === 'reminder') {
      priority = 2; // Higher priority for invitations and reminders
    }
    
    // Send notification
    return await this.sendNotification(
      userId,
      NotificationType.SKILL_SWAP,
      title,
      content,
      priority,
      undefined,
      undefined,
      undefined,
      `skill_swap_${activityType}_${skillSwapId}_${Date.now()}`,
      'standard'
    );
  }
  
  async sendLocalHangoutNotification(
    userId: string,
    hangoutId: string,
    activityType: 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder' | 'nearby',
    title: string,
    content: string
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!hangoutId || typeof hangoutId !== 'string' || hangoutId.trim().length === 0) {
      throw new Error('Hangout ID is required and must be a non-empty string');
    }
    
    // Add metadata for hangout notifications
    const metadata = {
      hangoutId,
      activityType,
      timestamp: new Date().toISOString()
    };
    
    // Set priority based on activity type
    let priority = 0;
    if (activityType === 'invitation' || activityType === 'started' || activityType === 'nearby' || activityType === 'reminder') {
      priority = 2; // Higher priority for invitations, nearby and reminders
    }
    
    // Send notification
    return await this.sendNotification(
      userId,
      NotificationType.HANGOUTS,
      title,
      content,
      priority,
      undefined,
      undefined,
      undefined,
      `hangout_${activityType}_${hangoutId}_${Date.now()}`,
      'standard'
    );
  }
  
  async sendSurpriseEventNotification(
    userId: string,
    eventId: string,
    eventType: 'created' | 'started' | 'invitation' | 'reminder' | 'exclusive',
    title: string,
    content: string
  ): Promise<Notification> {
    // Validate inputs
    if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
      throw new Error('User ID is required and must be a non-empty string');
    }
    
    if (!eventId || typeof eventId !== 'string' || eventId.trim().length === 0) {
      throw new Error('Event ID is required and must be a non-empty string');
    }
    
    // Add metadata for surprise event notifications
    const metadata = {
      eventId,
      eventType,
      timestamp: new Date().toISOString()
    };
    
    // Set priority based on event type
    let priority = 0;
    if (eventType === 'exclusive' || eventType === 'invitation' || eventType === 'reminder') {
      priority = 3; // Higher priority for exclusive events
    }
    
    // Send notification
    return await this.sendNotification(
      userId,
      NotificationType.SURPRISE_EVENTS,
      title,
      content,
      priority,
      undefined,
      undefined,
      undefined,
      `surprise_event_${eventType}_${eventId}_${Date.now()}`,
      'standard'
    );
  }
}