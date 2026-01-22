import { Notification, NotificationStatus, NotificationType } from '../models/Notification';

export interface NotificationRepository {
  create(notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<Notification>;
  findById(id: string): Promise<Notification | null>;
  findByUserId(userId: string): Promise<Notification[]>;
  findByUserIdAndStatus(userId: string, status: NotificationStatus): Promise<Notification[]>;
  findByType(type: NotificationType): Promise<Notification[]>;
  findByUserIdAndDeviceId(userId: string, deviceId: string): Promise<Notification[]>;
  update(id: string, updates: Partial<Notification>): Promise<Notification>;
  delete(id: string): Promise<void>;
  markAsRead(id: string): Promise<Notification>;
  markAsSent(id: string): Promise<Notification>;
  
  // Methods for new functional requirements
  findByPingMoments(userId: string): Promise<Notification[]>;
  findByDebateRooms(userId: string): Promise<Notification[]>;
  findBySkillSwap(userId: string): Promise<Notification[]>;
  findByHangouts(userId: string): Promise<Notification[]>;
  findBySurpriseEvents(userId: string): Promise<Notification[]>;
}