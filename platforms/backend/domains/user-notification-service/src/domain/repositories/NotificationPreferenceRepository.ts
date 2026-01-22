import { NotificationPreference } from '../models/NotificationPreference';

export interface NotificationPreferenceRepository {
  create(preference: Omit<NotificationPreference, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationPreference>;
  findByUserId(userId: string): Promise<NotificationPreference | null>;
  update(userId: string, updates: Partial<NotificationPreference>): Promise<NotificationPreference>;
  delete(userId: string): Promise<void>;
}