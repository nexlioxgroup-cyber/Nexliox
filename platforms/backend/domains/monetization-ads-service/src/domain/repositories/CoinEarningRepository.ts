import { CoinEarning } from '../models';

export interface CoinEarningRepository {
  create(coinEarning: Omit<CoinEarning, 'id' | 'createdAt'>): Promise<CoinEarning>;
  findById(id: string): Promise<CoinEarning | null>;
  findByUserId(userId: string, limit?: number, offset?: number): Promise<CoinEarning[]>;
  findByUserIdAndSource(userId: string, sourceType: string): Promise<CoinEarning[]>;
  getTotalEarningsByUserId(userId: string): Promise<number>;
  findAll(limit?: number, offset?: number): Promise<CoinEarning[]>;
  delete(id: string): Promise<void>;
}