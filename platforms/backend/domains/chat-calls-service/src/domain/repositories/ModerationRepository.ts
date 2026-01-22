import { ModerationAlert } from '../models/ModerationAlert';

export interface ModerationRepository {
  create(alert: Omit<ModerationAlert, 'id' | 'createdAt' | 'status'>): Promise<ModerationAlert>;
  findByRoom(roomId: string): Promise<ModerationAlert[]>;
  updateStatus(id: string, status: ModerationAlert['status']): Promise<void>;
}