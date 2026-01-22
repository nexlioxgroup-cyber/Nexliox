import { Chargeback, UserChargebackRate } from '../models/Chargeback';

export interface ChargebackRepository {
  save(chargeback: Chargeback): Promise<void>;
  findById(id: string): Promise<Chargeback | null>;
  findByUserId(userId: string): Promise<Chargeback[]>;
  findByStatus(status: string): Promise<Chargeback[]>;
  findRecentChargebacks(userId: string, days: number): Promise<Chargeback[]>;
  calculateUserChargebackRate(userId: string, days: number): Promise<UserChargebackRate>;
  findHighRiskUsers(threshold: number, days: number): Promise<UserChargebackRate[]>;
  deleteById(id: string): Promise<void>;
}