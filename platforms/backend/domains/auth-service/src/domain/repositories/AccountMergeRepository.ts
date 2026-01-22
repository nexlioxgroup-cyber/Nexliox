import { AccountMerge } from "../models/AccountMerge";

export interface AccountMergeRepository {
  create(
    accountMerge: Omit<AccountMerge, "id" | "createdAt" | "updatedAt">,
  ): Promise<AccountMerge>;
  findById(id: string): Promise<AccountMerge | null>;
  findByUserId(userId: string): Promise<AccountMerge[]>;
  update(id: string, updates: Partial<AccountMerge>): Promise<AccountMerge>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<number>;

  // Data retention methods
  deleteCompletedOlderThan(cutoffDate: Date): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;
}
