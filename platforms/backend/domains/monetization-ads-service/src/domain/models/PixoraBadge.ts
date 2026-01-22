export interface PixoraBadge {
  id: string;
  name: string;
  description?: string;
  category: string;  // 'monetization', 'engagement', 'achievement', etc.
  rewardCoins?: number;
  metadata?: Record<string, any>;
  isActive: boolean;
  createdAt: Date;
}

export interface UserPixoraBadge {
  id: string;
  userId: string;
  badgeId: string;
  earnedAt: Date;
  isClaimed: boolean;
  claimedAt?: Date;
  createdAt: Date;
}

export enum BadgeCategory {
  MONETIZATION = 'monetization',
  ENGAGEMENT = 'engagement',
  ACHIEVEMENT = 'achievement',
  CONTENT_CREATION = 'content_creation',
  REFERRAL = 'referral',
  STREAK = 'streak'
}