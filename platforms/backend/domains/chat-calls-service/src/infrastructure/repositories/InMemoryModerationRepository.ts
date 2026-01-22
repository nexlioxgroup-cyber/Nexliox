import { ModerationAlert } from '../../domain/models/ModerationAlert';
import { ModerationRepository } from '../../domain/repositories/ModerationRepository';
import { v4 as uuidv4 } from 'uuid';

export class InMemoryModerationRepository implements ModerationRepository {
  private store: ModerationAlert[] = [];

  async create(alert: Omit<ModerationAlert, 'id' | 'createdAt' | 'status'>): Promise<ModerationAlert> {
    const newAlert: ModerationAlert = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      status: 'open',
      ...alert,
    } as ModerationAlert;
    this.store.push(newAlert);
    return newAlert;
  }

  async findByRoom(roomId: string): Promise<ModerationAlert[]> {
    return this.store.filter((a) => a.roomId === roomId);
  }

  async updateStatus(id: string, status: ModerationAlert['status']): Promise<void> {
    const a = this.store.find((s) => s.id === id);
    if (a) a.status = status;
  }
}