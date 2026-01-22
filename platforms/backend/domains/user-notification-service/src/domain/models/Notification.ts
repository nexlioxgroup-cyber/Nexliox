export enum NotificationType {
  PUSH = 'push',
  EMAIL = 'email',
  SMS = 'sms',
  PING_MOMENTS = 'ping_moments',
  DEBATE_ROOMS = 'debate_rooms',
  SKILL_SWAP = 'skill_swap',
  HANGOUTS = 'hangouts',
  SURPRISE_EVENTS = 'surprise_events'
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  FAILED = 'failed',
  READ = 'read'
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  content: string;
  status: NotificationStatus;
  priority: number;
  scheduledAt?: Date;
  sentAt?: Date;
  readAt?: Date;
  deviceId?: string;
  deviceType?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}