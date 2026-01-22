import { Notification, NotificationStatus, NotificationType } from '../../domain/models/Notification';
import { NotificationRepository } from '../../domain/repositories/NotificationRepository';

export class NotificationRepositoryImpl implements NotificationRepository {
  private notifications: Notification[] = [];

  async create(notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<Notification> {
    const newNotification: Notification = {
      id: this.generateId(),
      ...notification,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.notifications.push(newNotification);
    return newNotification;
  }

  async findById(id: string): Promise<Notification | null> {
    const notification = this.notifications.find(n => n.id === id);
    return notification || null;
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId);
  }

  async findByUserIdAndStatus(userId: string, status: NotificationStatus): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.status === status);
  }

  async findByType(type: NotificationType): Promise<Notification[]> {
    return this.notifications.filter(n => n.type === type);
  }

  async findByUserIdAndDeviceId(userId: string, deviceId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.deviceId === deviceId);
  }

  async update(id: string, updates: Partial<Notification>): Promise<Notification> {
    const index = this.notifications.findIndex(n => n.id === id);
    
    if (index === -1) {
      throw new Error('Notification not found');
    }
    
    const updatedNotification = {
      ...this.notifications[index],
      ...updates,
      updatedAt: new Date()
    };
    
    this.notifications[index] = updatedNotification;
    return updatedNotification;
  }

  async delete(id: string): Promise<void> {
    const index = this.notifications.findIndex(n => n.id === id);
    
    if (index === -1) {
      throw new Error('Notification not found');
    }
    
    this.notifications.splice(index, 1);
  }

  async markAsRead(id: string): Promise<Notification> {
    return await this.update(id, { 
      status: NotificationStatus.READ,
      readAt: new Date()
    });
  }

  async markAsSent(id: string): Promise<Notification> {
    return await this.update(id, { 
      status: NotificationStatus.SENT,
      sentAt: new Date()
    });
  }

  private generateId(): string {
    return 'notification-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }
  
  // Methods for new functional requirements
  async findByPingMoments(userId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.type === NotificationType.PING_MOMENTS);
  }
  
  async findByDebateRooms(userId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.type === NotificationType.DEBATE_ROOMS);
  }
  
  async findBySkillSwap(userId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.type === NotificationType.SKILL_SWAP);
  }
  
  async findByHangouts(userId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.type === NotificationType.HANGOUTS);
  }
  
  async findBySurpriseEvents(userId: string): Promise<Notification[]> {
    return this.notifications.filter(n => n.userId === userId && n.type === NotificationType.SURPRISE_EVENTS);
  }
}