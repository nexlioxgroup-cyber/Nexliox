export interface NotificationPreference {
  id: string;
  userId: string;
  pushEnabled: boolean;
  emailEnabled: boolean;
  smsEnabled: boolean;
  metadata?: {
    dndWindows?: Array<{ start: string; end: string }>;
    dndDelayPreference?: 'next_available' | 'batch' | 'discard';
  };
  createdAt: Date;
  updatedAt: Date;
}