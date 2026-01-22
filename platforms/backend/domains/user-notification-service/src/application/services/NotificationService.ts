import { Notification, NotificationStatus, NotificationType } from '../../domain/models/Notification';
import { NotificationPreference } from '../../domain/models/NotificationPreference';
import { NotificationTemplate } from '../../domain/models/NotificationTemplate';
import { DSRRequest } from '../../infrastructure/services/DSRService';

import { NotificationRepository } from '../../domain/repositories/NotificationRepository';
import { NotificationPreferenceRepository } from '../../domain/repositories/NotificationPreferenceRepository';
import { NotificationTemplateRepository } from '../../domain/repositories/NotificationTemplateRepository';

export interface NotificationService {
  // Notification management
  sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    content: string,
    priority?: number,
    scheduledAt?: Date,
    deviceId?: string,
    deviceType?: string,
    dedupeKey?: string,
    userType?: 'standard' | 'creator' | 'business'
  ): Promise<Notification>;
  
  getNotificationById(id: string): Promise<Notification | null>;
  getNotificationsByUserId(userId: string): Promise<Notification[]>;
  getNotificationsByUserIdAndStatus(userId: string, status: NotificationStatus): Promise<Notification[]>;
  getNotificationsByUserIdAndDeviceId(userId: string, deviceId: string): Promise<Notification[]>;
  
  markNotificationAsRead(id: string): Promise<Notification>;
  markNotificationAsSent(id: string): Promise<Notification>;
  deleteNotification(id: string): Promise<void>;
  
  // Preference management
  getNotificationPreferences(userId: string): Promise<NotificationPreference | null>;
  updateNotificationPreferences(
    userId: string,
    preferences: Partial<Omit<NotificationPreference, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<NotificationPreference>;
  
  // Template management
  createNotificationTemplate(
    name: string,
    type: NotificationTemplate['type'],
    content: string,
    subject?: string
  ): Promise<NotificationTemplate>;
  
  getNotificationTemplateById(id: string): Promise<NotificationTemplate | null>;
  getNotificationTemplateByName(name: string): Promise<NotificationTemplate | null>;
  
  // Add these missing methods
  getAllNotificationTemplates(): Promise<NotificationTemplate[]>;
  updateNotificationTemplate(
    id: string,
    updates: Partial<Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<NotificationTemplate | null>;
  deleteNotificationTemplate(id: string): Promise<void>;
  
  sendTemplatedNotification(
    userId: string,
    templateId: string,
    variables: Record<string, any>,
    deviceId?: string,
    deviceType?: string,
    dedupeKey?: string,
    userType?: 'standard' | 'creator' | 'business'
  ): Promise<Notification>;
  
  // DSR (Data Subject Request) management
  createDSRRequest(
    userId: string,
    type: 'export' | 'delete' | 'correct',
    reason?: string
  ): Promise<DSRRequest>;
  
  processDSRExportRequest(userId: string): Promise<any>;
  processDSRDeletionRequest(userId: string, reason?: string): Promise<boolean>;
  processDSRCorrectionRequest(userId: string, corrections: Partial<any>): Promise<boolean>;
  
  // Functional Requirements Implementation
  // FR-SR6 - Ping Moments: Allow users to send predefined emotional signals
  sendPingMomentNotification(
    userId: string,
    momentType: 'happy' | 'excited' | 'sad' | 'angry' | 'surprised' | 'love' | 'care' | 'celebrate' | 'support' | 'thoughts',
    senderId: string,
    message?: string
  ): Promise<Notification>;
  
  // FR-RS2 - Pop-Up Debate Rooms: Notify for debate room activities
  sendDebateRoomNotification(
    userId: string,
    debateRoomId: string,
    activityType: 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder',
    title: string,
    content: string
  ): Promise<Notification>;
  
  // FR-RS4 - Skill-Swap Corners: Notify for skill exchange sessions
  sendSkillSwapNotification(
    userId: string,
    skillSwapId: string,
    activityType: 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder',
    title: string,
    content: string
  ): Promise<Notification>;
  
  // FR-RS5 - Local Hangouts: Notify for local hangout events
  sendLocalHangoutNotification(
    userId: string,
    hangoutId: string,
    activityType: 'created' | 'joined' | 'started' | 'ended' | 'invitation' | 'reminder' | 'nearby',
    title: string,
    content: string
  ): Promise<Notification>;
  
  // FR-NE4 - Surprise Events: Notify for surprise events
  sendSurpriseEventNotification(
    userId: string,
    eventId: string,
    eventType: 'created' | 'started' | 'invitation' | 'reminder' | 'exclusive',
    title: string,
    content: string
  ): Promise<Notification>;
}