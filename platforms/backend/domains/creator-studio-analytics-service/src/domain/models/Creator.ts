export enum CreatorTier {
  STANDARD = "standard",
  PREMIUM = "premium",
  VERIFIED = "verified",
}

export enum KYCStatus {
  NOT_SUBMITTED = "not_submitted",
  PENDING = "pending",
  VERIFIED = "verified",
  REJECTED = "rejected",
}

export interface Creator {
  id: string;
  userId: string;
  tier: CreatorTier;
  kycStatus: KYCStatus;
  payoutRef: string;
  coins: number; // For FR-E1 - Coin Earnings
  unlockedFeatures: string[]; // For FR-GG5 - Feature Unlock Rewards
  settings: Record<string, any>;
  analyticsSettings: {
    visionDeskEnabled: boolean; // For FR-VIS1 - VisionDesk analytics
    proLinkEnabled: boolean; // For FR-PRO2 - ProLink analytics
    pixoraEnabled: boolean; // For FR-PIX2 - Pixora analytics
    defaultViewRange: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
