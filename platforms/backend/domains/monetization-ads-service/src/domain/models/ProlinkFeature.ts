export interface ProlinkFeature {
  id: string;
  featureName: string;
  description?: string;
  priceInCoins?: number;
  priceInInr?: number;
  accessType: string;  // 'one_time', 'subscription'
  metadata?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserProlinkFeature {
  id: string;
  userId: string;
  featureId: string;
  purchaseType: string;  // 'coins', 'inr', 'free_trial', 'reward'
  purchaseAmount?: number;  // Amount paid in currency
  coinsSpent?: number;      // Coins spent if purchaseType is 'coins'
  accessStart: Date;
  accessEnd?: Date;
  isActive: boolean;
  createdAt: Date;
}