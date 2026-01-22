import { DeviceContact } from "../models/DeviceContact";

export interface DeviceContactRepository {
  create(
    deviceContact: Omit<DeviceContact, "id" | "createdAt" | "updatedAt">,
  ): Promise<DeviceContact>;
  findById(id: string): Promise<DeviceContact | null>;
  findByUserId(userId: string): Promise<DeviceContact[]>;
  update(id: string, updates: Partial<DeviceContact>): Promise<DeviceContact>;
  delete(id: string): Promise<void>;
  deleteByUserId(userId: string): Promise<number>;

  // Data retention methods
  deleteOlderThan(cutoffDate: Date): Promise<number>;
  anonymizeOlderThan(cutoffDate: Date): Promise<number>;

  // Deduplication methods
  findDuplicates(): Promise<DeviceContact[]>;
  removeDuplicates(contactIds: string[]): Promise<number>;
}
