import { RefreshToken } from "../models/RefreshToken";

export interface RefreshTokenRepository {
  create(token: Omit<RefreshToken, "id" | "createdAt">): Promise<RefreshToken>;
  findById(id: string): Promise<RefreshToken | null>;
  findByTokenHash(tokenHash: string): Promise<RefreshToken | null>;
  findByUserId(userId: string): Promise<RefreshToken[]>;
  update(id: string, updates: Partial<RefreshToken>): Promise<RefreshToken>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<number>;
  deleteExpired(): Promise<number>;

  // Data retention methods
  deleteExpiredBefore(cutoffDate: Date): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;

  // Key rotation methods
  findByKeyVersion(keyVersion: string): Promise<RefreshToken[]>;
  updateKeyVersion(oldVersion: string, newVersion: string): Promise<number>;
}
