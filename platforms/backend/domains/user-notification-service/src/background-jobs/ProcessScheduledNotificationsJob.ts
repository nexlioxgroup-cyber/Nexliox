import { NotificationRepository } from '../domain/repositories/NotificationRepository';
import { Notification, NotificationStatus, NotificationType } from '../domain/models/Notification';
import { PushNotificationService } from '../infrastructure/services/PushNotificationService';

export class ProcessScheduledNotificationsJob {
  private pushNotificationService: PushNotificationService;

  constructor(private notificationRepository: NotificationRepository) {
    this.pushNotificationService = new PushNotificationService();
  }

  async run(): Promise<void> {
    console.log('Processing scheduled notifications...');
    
    try {
      // 1. Find notifications that are scheduled and due to be sent
      const scheduledNotifications = await this.findScheduledNotifications();
      
      // 2. Process them (send emails, push notifications, etc.)
      for (const notification of scheduledNotifications) {
        await this.processNotification(notification);
      }
      
      // 3. Retry failed notifications
      const failedNotifications = await this.findFailedNotifications();
      for (const notification of failedNotifications) {
        await this.retryFailedNotification(notification);
      }
      
      // 4. Clean up old notifications
      await this.cleanupOldNotifications();
      
      console.log('Scheduled notifications processed successfully');
    } catch (error) {
      console.error('Error processing scheduled notifications:', error);
      throw error;
    }
  }

  private async findScheduledNotifications(): Promise<Notification[]> {
    // In a real implementation, we would query the database for notifications
    // that are scheduled and due to be sent (scheduledAt <= now)
    // For now, we'll return an empty array
    return [];
  }

  private async processNotification(notification: Notification): Promise<void> {
    try {
      // Update status to SENT
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.SENT,
        sentAt: new Date()
      });
      
      // Send push notification if type is PUSH
      if (notification.type === NotificationType.PUSH) {
        await this.pushNotificationService.sendPushNotification(notification.userId, notification);
      }
      
      console.log(`Processed notification ${notification.id}`);
    } catch (error) {
      console.error(`Error processing notification ${notification.id}:`, error);
      
      // Update status to FAILED
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.FAILED
      });
    }
  }

  private async findFailedNotifications(): Promise<Notification[]> {
    // In a real implementation, we would query the database for notifications
    // that have failed and are eligible for retry (failed < maxRetries)
    // For now, we'll return an empty array
    return [];
  }

  private async retryFailedNotification(notification: Notification): Promise<void> {
    try {
      // Get the number of previous attempts
      const attemptCount = notification.metadata?.attemptCount || 0;
      
      // If we've exceeded the maximum retry attempts, mark as permanently failed
      if (attemptCount >= 3) {
        await this.notificationRepository.update(notification.id, {
          status: NotificationStatus.FAILED,
          metadata: {
            ...notification.metadata,
            permanentlyFailed: true
          }
        });
        return;
      }
      
      // Update status to PENDING and increment attempt count
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.PENDING,
        metadata: {
          ...notification.metadata,
          attemptCount: attemptCount + 1
        }
      });
      
      // Retry sending the notification
      await this.processNotification(notification);
      
      console.log(`Retried notification ${notification.id}`);
    } catch (error) {
      console.error(`Error retrying notification ${notification.id}:`, error);
    }
  }

  private async cleanupOldNotifications(): Promise<void> {
    // In a real implementation, we would delete notifications that are older
    // than a certain threshold (e.g., 30 days)
    console.log('Cleaning up old notifications...');
  }
}