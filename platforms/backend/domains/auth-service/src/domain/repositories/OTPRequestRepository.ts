import { OTPRequest } from "../models/OTPRequest";

export interface OTPRequestRepository {
  create(otp: Omit<OTPRequest, "id" | "createdAt">): Promise<OTPRequest>;
  findById(id: string): Promise<OTPRequest | null>;
  findByPhone(phone: string): Promise<OTPRequest[]>;
  findByUserId(userId: string): Promise<OTPRequest[]>;
  update(id: string, updates: Partial<OTPRequest>): Promise<OTPRequest>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<number>;
  deleteExpired(): Promise<number>;

  // Data retention methods
  deleteExpiredBefore(cutoffDate: Date): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;
}
