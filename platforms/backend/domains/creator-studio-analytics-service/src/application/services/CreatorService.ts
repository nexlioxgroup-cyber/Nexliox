import { Creator, CreatorTier, KYCStatus } from "../../domain/models";

export interface CreatorService {
  getCreator(id: string): Promise<Creator | null>;
  getCreatorByUserId(userId: string): Promise<Creator | null>;
  createCreator(
    userId: string,
    tier: CreatorTier,
    kycStatus: KYCStatus,
  ): Promise<Creator>;
  updateCreatorTier(id: string, tier: CreatorTier): Promise<Creator>;
  updateCreatorKYCStatus(id: string, status: KYCStatus): Promise<Creator>;
  deleteCreator(id: string): Promise<boolean>;
  
  // Coin Earnings functionality (FR-E1)
  addCreatorCoins(id: string, amount: number): Promise<Creator>;
  spendCreatorCoins(id: string, amount: number): Promise<Creator>;
  
  // Feature Unlock Rewards functionality (FR-GG5)
  unlockCreatorFeature(id: string, featureId: string): Promise<Creator>;
  lockCreatorFeature(id: string, featureId: string): Promise<Creator>;
  
  // Analytics settings functionality
  updateAnalyticsSettings(id: string, settings: Partial<Creator['analyticsSettings']>): Promise<Creator>;
}
