export interface PaidSkillRoom {
  id: string;
  name: string;
  description?: string;
  priceInCoins: number;
  priceInInr: number;
  accessType: string;  // 'one_time', 'subscription', 'time_limited'
  durationMinutes?: number;  // For time-limited access
  metadata?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserSkillRoomAccess {
  id: string;
  userId: string;
  skillRoomId: string;
  purchaseType: string;  // 'coins', 'inr', 'free_trial', 'reward'
  purchaseAmount?: number;  // Amount paid in currency
  coinsSpent?: number;      // Coins spent if purchaseType is 'coins'
  accessStart: Date;
  accessEnd?: Date;
  isActive: boolean;
  createdAt: Date;
}

export enum AccessType {
  ONE_TIME = 'one_time',
  SUBSCRIPTION = 'subscription',
  TIME_LIMITED = 'time_limited'
}

export enum PurchaseType {
  COINS = 'coins',
  INR = 'inr',
  FREE_TRIAL = 'free_trial',
  REWARD = 'reward'
}