import { TwoFactorAuth, AuthenticatedDevice } from "../models/TwoFactorAuth";

export interface TwoFactorAuthRepository {
  createTwoFactorAuth(
    twoFactorAuth: Omit<TwoFactorAuth, "id" | "createdAt" | "updatedAt">,
  ): Promise<TwoFactorAuth>;
  findById(id: string): Promise<TwoFactorAuth | null>;
  findByUserId(userId: string): Promise<TwoFactorAuth | null>;
  findByMethod(userId: string, method: string): Promise<TwoFactorAuth | null>;
  updateTwoFactorAuth(
    id: string,
    updates: Partial<TwoFactorAuth>,
  ): Promise<TwoFactorAuth>;
  deleteTwoFactorAuth(id: string): Promise<void>;

  // Authenticated devices methods
  createAuthenticatedDevice(
    device: Omit<AuthenticatedDevice, "id" | "createdAt" | "updatedAt">,
  ): Promise<AuthenticatedDevice>;
  findDeviceByUserIdAndDeviceId(
    userId: string,
    deviceId: string,
  ): Promise<AuthenticatedDevice | null>;
  findDevicesByUserId(userId: string): Promise<AuthenticatedDevice[]>;
  updateAuthenticatedDevice(
    id: string,
    updates: Partial<AuthenticatedDevice>,
  ): Promise<AuthenticatedDevice>;
  deleteAuthenticatedDevice(id: string): Promise<void>;
  deleteDevicesByUserId(userId: string): Promise<void>;

  // Data retention methods
  deleteForDeletedUsers(): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;
}
