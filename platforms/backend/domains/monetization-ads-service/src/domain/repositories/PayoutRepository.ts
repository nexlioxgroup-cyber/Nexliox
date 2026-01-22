import { Payout } from '../models';

export interface PayoutRepository {
  create(payout: Omit<Payout, 'id' | 'requestedAt' | 'createdAt' | 'updatedAt'>): Promise<Payout>;
  findById(id: string): Promise<Payout | null>;
  findByUserId(userId: string): Promise<Payout[]>;
  update(id: string, updates: Partial<Payout>): Promise<Payout>;
  delete(id: string): Promise<void>;
}