import { Payout } from '../models/Payout';

export interface PayoutRepository {
  save(payout: Payout): Promise<void>;
  findById(id: string): Promise<Payout | null>;
  findByUserId(userId: string): Promise<Payout[]>;
  findByStatus(status: string): Promise<Payout[]>;
  findUpdatedAfter(timestamp: Date): Promise<Payout[]>;
  deleteById(id: string): Promise<void>;
}