import { UserCoinsBalance } from '../models';

export interface UserCoinsBalanceRepository {
  create(userCoinsBalance: Omit<UserCoinsBalance, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserCoinsBalance>;
  findById(id: string): Promise<UserCoinsBalance | null>;
  findByUserId(userId: string): Promise<UserCoinsBalance | null>;
  update(id: string, updates: Partial<UserCoinsBalance>): Promise<UserCoinsBalance>;
  delete(id: string): Promise<void>;
}