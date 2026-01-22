import { Creator, CreatorTier, KYCStatus } from "../models/Creator";

export interface CreatorRepository {
  findById(id: string): Promise<Creator | null>;
  findByUserId(userId: string): Promise<Creator | null>;
  create(
    creator: Omit<Creator, "id" | "createdAt" | "updatedAt">,
  ): Promise<Creator>;
  update(id: string, updates: Partial<Creator>): Promise<Creator>;
  updateTier(id: string, tier: CreatorTier): Promise<Creator>;
  updateKYCStatus(id: string, status: KYCStatus): Promise<Creator>;
  delete(id: string): Promise<boolean>;
}
