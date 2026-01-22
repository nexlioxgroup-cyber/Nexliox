import { NotificationPreference } from '../../domain/models/NotificationPreference';
import { NotificationPreferenceRepository } from '../../domain/repositories/NotificationPreferenceRepository';

export class NotificationPreferenceRepositoryImpl implements NotificationPreferenceRepository {
  private preferences: Map<string, NotificationPreference> = new Map();

  async create(preference: Omit<NotificationPreference, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationPreference> {
    const newPreference: NotificationPreference = {
      id: this.generateId(),
      ...preference,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.preferences.set(preference.userId, newPreference);
    return newPreference;
  }

  async findByUserId(userId: string): Promise<NotificationPreference | null> {
    const preference = this.preferences.get(userId);
    return preference || null;
  }

  async update(userId: string, updates: Partial<NotificationPreference>): Promise<NotificationPreference> {
    const existingPreference = this.preferences.get(userId);
    
    if (!existingPreference) {
      throw new Error('Notification preferences not found for user');
    }
    
    const updatedPreference = {
      ...existingPreference,
      ...updates,
      updatedAt: new Date()
    };
    
    this.preferences.set(userId, updatedPreference);
    return updatedPreference;
  }

  async delete(userId: string): Promise<void> {
    this.preferences.delete(userId);
  }

  private generateId(): string {
    return 'preference-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
}