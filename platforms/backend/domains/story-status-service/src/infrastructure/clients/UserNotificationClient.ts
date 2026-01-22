import logger from '../observability/logging';

export interface NotificationPayload {
  userId: string;
  title: string;
  message: string;
  type: string;
  data?: Record<string, any>;
}

export class UserNotificationClient {
  private baseUrl: string;

  constructor(config: { baseUrl: string }) {
    this.baseUrl = config.baseUrl;
  }

  async sendNotification(notification: NotificationPayload): Promise<void> {
    try {
      // In a real implementation, this would make an HTTP request to the notification service
      logger.info('Notification sent', { 
        userId: notification.userId, 
        type: notification.type,
        title: notification.title 
      });
    } catch (error) {
      logger.error('Failed to send notification', error);
      throw error;
    }
  }

  async sendStoryNotification(userId: string, storyId: string, action: string): Promise<void> {
    const notification: NotificationPayload = {
      userId,
      title: 'Story Update',
      message: `Your story has been ${action}`,
      type: 'story_update',
      data: {
        storyId,
        action
      }
    };

    await this.sendNotification(notification);
  }
}