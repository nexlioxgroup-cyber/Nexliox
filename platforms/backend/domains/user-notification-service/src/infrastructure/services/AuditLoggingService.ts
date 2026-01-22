import { Notification } from '../../domain/models/Notification';
import { NotificationPreference } from '../../domain/models/NotificationPreference';

export class AuditLoggingService {
  /**
   * Log a notification-related action
   * @param action The action performed
   * @param userId The user ID
   * @param details Additional details about the action
   * @param metadata Optional metadata
   */
  async logNotificationAction(
    action: string,
    userId: string,
    details: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    const logEntry = {
      id: this.generateId(),
      action,
      userId,
      details,
      metadata,
      timestamp: new Date().toISOString(),
      service: 'user-notification'
    };
    
    // In a real implementation, we would:
    // 1. Write to a dedicated audit log database or file
    // 2. Send to a centralized logging system
    // 3. Ensure logs are immutable and tamper-proof
    
    console.log('AUDIT LOG:', JSON.stringify(logEntry));
    
    // For compliance, we should retain audit logs for at least 90 days
    // This would be handled by the logging infrastructure
  }

  /**
   * Log notification creation
   * @param notification The created notification
   * @param userId The user ID (if different from notification userId)
   */
  async logNotificationCreated(notification: Notification, userId?: string): Promise<void> {
    await this.logNotificationAction(
      'notification_created',
      userId || notification.userId,
      `Notification ${notification.id} created`,
      {
        notificationId: notification.id,
        type: notification.type,
        title: notification.title,
        priority: notification.priority,
        scheduledAt: notification.scheduledAt?.toISOString(),
        deviceId: notification.deviceId,
        deviceType: notification.deviceType
      }
    );
  }

  /**
   * Log notification status change
   * @param notificationId The notification ID
   * @param userId The user ID
   * @param oldStatus The previous status
   * @param newStatus The new status
   */
  async logNotificationStatusChanged(
    notificationId: string,
    userId: string,
    oldStatus: string,
    newStatus: string
  ): Promise<void> {
    await this.logNotificationAction(
      'notification_status_changed',
      userId,
      `Notification ${notificationId} status changed from ${oldStatus} to ${newStatus}`,
      {
        notificationId,
        oldStatus,
        newStatus
      }
    );
  }

  /**
   * Log notification deletion
   * @param notificationId The notification ID
   * @param userId The user ID
   */
  async logNotificationDeleted(notificationId: string, userId: string): Promise<void> {
    await this.logNotificationAction(
      'notification_deleted',
      userId,
      `Notification ${notificationId} deleted`,
      {
        notificationId
      }
    );
  }

  /**
   * Log preference changes
   * @param userId The user ID
   * @param oldPreferences The old preferences
   * @param newPreferences The new preferences
   */
  async logPreferenceChanged(
    userId: string,
    oldPreferences: NotificationPreference | null,
    newPreferences: NotificationPreference
  ): Promise<void> {
    await this.logNotificationAction(
      'preferences_changed',
      userId,
      `Notification preferences updated for user ${userId}`,
      {
        oldPreferences: oldPreferences ? {
          pushEnabled: oldPreferences.pushEnabled,
          emailEnabled: oldPreferences.emailEnabled,
          smsEnabled: oldPreferences.smsEnabled,
          dndWindows: oldPreferences.metadata?.dndWindows,
          dndDelayPreference: oldPreferences.metadata?.dndDelayPreference
        } : null,
        newPreferences: {
          pushEnabled: newPreferences.pushEnabled,
          emailEnabled: newPreferences.emailEnabled,
          smsEnabled: newPreferences.smsEnabled,
          dndWindows: newPreferences.metadata?.dndWindows,
          dndDelayPreference: newPreferences.metadata?.dndDelayPreference
        }
      }
    );
  }

  /**
   * Log template creation
   * @param templateId The template ID
   * @param userId The user ID (admin or system)
   * @param templateName The template name
   */
  async logTemplateCreated(templateId: string, userId: string, templateName: string): Promise<void> {
    await this.logNotificationAction(
      'template_created',
      userId,
      `Notification template ${templateName} (${templateId}) created`,
      {
        templateId,
        templateName
      }
    );
  }

  /**
   * Log template deletion
   * @param templateId The template ID
   * @param userId The user ID (admin or system)
   * @param templateName The template name
   */
  async logTemplateDeleted(templateId: string, userId: string, templateName: string): Promise<void> {
    await this.logNotificationAction(
      'template_deleted',
      userId,
      `Notification template ${templateName} (${templateId}) deleted`,
      {
        templateId,
        templateName
      }
    );
  }

  /**
   * Log failed notification delivery
   * @param notificationId The notification ID
   * @param userId The user ID
   * @param error The error that occurred
   */
  async logNotificationFailure(
    notificationId: string,
    userId: string,
    error: string
  ): Promise<void> {
    await this.logNotificationAction(
      'notification_delivery_failed',
      userId,
      `Notification ${notificationId} delivery failed`,
      {
        notificationId,
        error
      }
    );
  }

  /**
   * Log successful notification delivery
   * @param notificationId The notification ID
   * @param userId The user ID
   * @param deliveryMethod The method used for delivery
   */
  async logNotificationSuccess(
    notificationId: string,
    userId: string,
    deliveryMethod: string
  ): Promise<void> {
    await this.logNotificationAction(
      'notification_delivered',
      userId,
      `Notification ${notificationId} delivered via ${deliveryMethod}`,
      {
        notificationId,
        deliveryMethod
      }
    );
  }

  /**
   * Export audit logs for a user (for DSR compliance)
   * @param userId The user ID
   * @param startDate Optional start date for export
   * @param endDate Optional end date for export
   * @returns Array of audit log entries
   */
  async exportUserAuditLogs(
    userId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<Array<any>> {
    // In a real implementation, we would query the audit log database
    // for entries related to this user within the specified date range
    
    console.log(`Exporting audit logs for user ${userId}`, { startDate, endDate });
    
    // Return mock data for demonstration
    return [
      {
        id: this.generateId(),
        action: 'notification_created',
        userId,
        details: 'Sample audit log entry',
        timestamp: new Date().toISOString()
      }
    ];
  }

  private generateId(): string {
    return 'audit-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
}