import { FailedLogin } from "../models/FailedLogin";

export interface FailedLoginRepository {
  create(
    failedLogin: Omit<FailedLogin, "id" | "createdAt">,
  ): Promise<FailedLogin>;
  findById(id: string): Promise<FailedLogin | null>;
  findByIdentifier(identifier: string): Promise<FailedLogin | null>;
  findByUserId(userId: string): Promise<FailedLogin[]>;
  update(id: string, updates: Partial<FailedLogin>): Promise<FailedLogin>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<number>;

  // Data retention methods
  deleteOlderThan(cutoffDate: Date): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;

  // Fraud detection methods
  findByDateRange(startDate: Date, endDate: Date): Promise<FailedLogin[]>;
}
