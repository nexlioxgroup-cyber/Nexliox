export interface UserReward {
  id: string;
  userId: string;
  rewardType: string;  // 'badge', 'feature_unlock', 'coin_bonus', 'special_access', etc.
  rewardName: string;
  rewardDescription?: string;
  rewardValue: string;  // Value of the reward (e.g., badge name, feature ID, coin amount)
  metadata?: Record<string, any>;
  claimed: boolean;
  claimedAt?: Date;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum RewardType {
  BADGE = 'badge',
  FEATURE_UNLOCK = 'feature_unlock',
  COIN_BONUS = 'coin_bonus',
  SPECIAL_ACCESS = 'special_access',
  SUBSCRIPTION_BONUS = 'subscription_bonus',
  REFERRAL_REWARD = 'referral_reward',
  ACHIEVEMENT = 'achievement'
}