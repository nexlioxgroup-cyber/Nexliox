import { NotificationRepository } from '../domain/repositories/NotificationRepository';
import { Notification, NotificationStatus, NotificationType } from '../domain/models/Notification';
import { PushNotificationService } from '../infrastructure/services/PushNotificationService';

export class NotificationRetryJob {
  private pushNotificationService: PushNotificationService;
  private readonly MAX_RETRIES = 3;
  private readonly BACKOFF_BASE = 2; // Exponential backoff: 2^n seconds

  constructor(private notificationRepository: NotificationRepository) {
    this.pushNotificationService = new PushNotificationService();
  }

  async run(): Promise<void> {
    console.log('Running notification retry job...');
    
    try {
      // Find failed notifications that are eligible for retry
      const failedNotifications = await this.findRetryableNotifications();
      
      console.log(`Found ${failedNotifications.length} notifications eligible for retry`);
      
      // Retry each notification
      for (const notification of failedNotifications) {
        await this.retryNotification(notification);
      }
      
      console.log('Notification retry job completed successfully');
    } catch (error) {
      console.error('Error in notification retry job:', error);
      throw error;
    }
  }

  /**
   * Find failed notifications that are eligible for retry based on exponential backoff
   */
  private async findRetryableNotifications(): Promise<Notification[]> {
    try {
      // Get all notifications with FAILED status
      const allNotifications = await (this.notificationRepository as any).findByStatus?.(NotificationStatus.FAILED) || [];
      
      const now = Date.now();
      const retryableNotifications: Notification[] = [];

      for (const notification of allNotifications) {
        const attemptCount = notification.metadata?.attemptCount || 0;
        const lastAttempt = notification.metadata?.lastAttempt;
        const permanentlyFailed = notification.metadata?.permanentlyFailed === true;

        // Skip if permanently failed
        if (permanentlyFailed) {
          continue;
        }

        // Skip if exceeded max retries
        if (attemptCount >= this.MAX_RETRIES) {
          // Mark as permanently failed
          await this.notificationRepository.update(notification.id, {
            status: NotificationStatus.FAILED,
            metadata: {
              ...notification.metadata,
              permanentlyFailed: true,
              failureReason: 'Max retries exceeded'
            }
          });
          continue;
        }

        // Calculate if enough time has passed for retry (exponential backoff)
        if (lastAttempt) {
          const backoffDelayMs = Math.pow(this.BACKOFF_BASE, attemptCount) * 1000;
          const timeSinceLastAttempt = now - new Date(lastAttempt).getTime();

          if (timeSinceLastAttempt < backoffDelayMs) {
            // Not enough time has passed yet
            continue;
          }
        }

        // This notification is eligible for retry
        retryableNotifications.push(notification);
      }

      return retryableNotifications;
    } catch (error) {
      console.error('Error finding retryable notifications:', error);
      return [];
    }
  }

  /**
   * Retry sending a single notification
   */
  private async retryNotification(notification: Notification): Promise<void> {
    try {
      const attemptCount = notification.metadata?.attemptCount || 0;

      // Update status to PENDING and increment attempt count
      const updatedNotification = await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.PENDING,
        metadata: {
          ...notification.metadata,
          attemptCount: attemptCount + 1,
          lastAttemptTime: new Date().toISOString(),
          nextRetryTime: this.calculateNextRetryTime(attemptCount + 1).toISOString()
        }
      });

      // Retry sending the notification based on its type
      switch (updatedNotification.type) {
        case NotificationType.PUSH:
          await this.sendPushNotification(updatedNotification);
          break;
        case NotificationType.EMAIL:
          await this.sendEmailNotification(updatedNotification);
          break;
        case NotificationType.SMS:
          await this.sendSmsNotification(updatedNotification);
          break;
        default:
          throw new Error(`Unsupported notification type: ${updatedNotification.type}`);
      }

      console.log(`Successfully retried notification ${notification.id} (attempt ${attemptCount + 1} of ${this.MAX_RETRIES})`);
    } catch (error: any) {
      console.error(`Error retrying notification ${notification.id}:`, error);

      // Update status to FAILED with error details
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.FAILED,
        metadata: {
          ...notification.metadata,
          lastError: error.message || 'Unknown error',
          failureTime: new Date().toISOString()
        }
      });
    }
  }

  /**
   * Calculate when the next retry should occur
   */
  private calculateNextRetryTime(nextAttempt: number): Date {
    const backoffDelaySeconds = Math.pow(this.BACKOFF_BASE, nextAttempt - 1);
    // Cap at 1 hour maximum
    const cappedDelaySeconds = Math.min(backoffDelaySeconds, 3600);
    return new Date(Date.now() + cappedDelaySeconds * 1000);
  }

  private async sendPushNotification(notification: Notification): Promise<void> {
    const success = await this.pushNotificationService.sendPushNotification(
      notification.userId, 
      notification
    );
    
    if (success) {
      // Update status to SENT
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.SENT,
        sentAt: new Date()
      });
    } else {
      // Keep status as FAILED for next retry
      throw new Error('Failed to send push notification');
    }
  }

  private async sendEmailNotification(notification: Notification): Promise<void> {
    // In a real implementation, we would integrate with SendGrid, AWS SES, or similar
    console.log(`Sending email notification to user ${notification.userId}:`, {
      title: notification.title,
      content: notification.content
    });
    
    // For now, simulate email sending with deterministic success
    const success = true; // In production, actually send the email
    
    if (success) {
      // Update status to SENT
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.SENT,
        sentAt: new Date(),
        metadata: {
          ...notification.metadata,
          sentVia: 'email',
          sentAt: new Date().toISOString()
        }
      });
    } else {
      throw new Error('Failed to send email notification');
    }
  }

  private async sendSmsNotification(notification: Notification): Promise<void> {
    // In a real implementation, we would integrate with Twilio, AWS SNS, or similar
    console.log(`Sending SMS notification to user ${notification.userId}:`, {
      title: notification.title,
      content: notification.content
    });
    
    // For now, simulate SMS sending with deterministic success
    const success = true; // In production, actually send the SMS
    
    if (success) {
      // Update status to SENT
      await this.notificationRepository.update(notification.id, {
        status: NotificationStatus.SENT,
        sentAt: new Date(),
        metadata: {
          ...notification.metadata,
          sentVia: 'sms',
          sentAt: new Date().toISOString()
        }
      });
    } else {
      throw new Error('Failed to send SMS notification');
    }
  }


}