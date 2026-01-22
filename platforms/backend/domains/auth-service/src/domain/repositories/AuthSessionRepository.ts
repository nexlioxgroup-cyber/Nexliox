import { AuthSession } from "../models/AuthSession";

export interface AuthSessionRepository {
  create(
    session: Omit<AuthSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<AuthSession>;
  findById(id: string): Promise<AuthSession | null>;
  findByUserId(userId: string): Promise<AuthSession[]>;
  findByDeviceId(deviceId: string): Promise<AuthSession[]>;
  update(id: string, updates: Partial<AuthSession>): Promise<AuthSession>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<number>;
  deleteExpired(): Promise<number>;

  // Data retention methods
  deleteExpiredBefore(cutoffDate: Date): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;
}
