// Notification model
export interface Notification {
  id: string;
  userId: string;
  userPersonaId: string;
  title: string;
  body: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'message' | 'follow' | 'like' | 'comment' | 'mention' | 'system';
  category: 'social' | 'content' | 'system' | 'promotional' | 'security';
  priority: 'low' | 'normal' | 'high' | 'critical';
  data?: Record<string, any>; // Additional notification data
  isRead: boolean;
  isDelivered: boolean;
  isPushed: boolean; // Whether push notification was sent
  deliveryMethods: ('push' | 'email' | 'in_app' | 'sms')[];
  scheduledAt?: Date; // For scheduled notifications
  expiresAt?: Date; // When the notification expires
  actionUrl?: string; // URL to navigate to when notification is clicked
  createdAt: Date;
  updatedAt: Date;
}

// User notification preferences model
export interface UserNotificationPreference {
  id: string;
  userId: string;
  notificationType: 'push' | 'email' | 'in_app' | 'sms';
  enabled: boolean;
  frequency: 'immediate' | 'daily_digest' | 'weekly_digest' | 'disabled';
  categories: string[]; // Which categories to receive notifications for
  createdAt: Date;
  updatedAt: Date;
}

// Push subscription model
export interface PushSubscription {
  id: string;
  userId: string;
  endpoint: string;
  p256dh: string; // Public key for encryption
  auth: string; // Auth token for encryption
  browser: string;
  deviceInfo?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Notification template model
export interface NotificationTemplate {
  id: string;
  name: string;
  type: string; // e.g., 'like_received', 'new_follower', 'system_alert'
  titleTemplate: string; // Template for title with placeholders
  bodyTemplate: string; // Template for body with placeholders
  defaultDeliveryMethods: ('push' | 'email' | 'in_app' | 'sms')[];
  variables: string[]; // Variables that can be used in templates
  createdAt: Date;
  updatedAt: Date;
}