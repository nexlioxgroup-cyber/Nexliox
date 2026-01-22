export interface FeatureUnlockQuest {
  id: string;
  questName: string;
  description?: string;
  rewardType: string;  // 'feature_access', 'badge', 'coins', 'special_item'
  rewardValue: string;  // ID of feature, badge name, coin amount, etc.
  requiredActions: Record<string, any>;  // Actions required to complete the quest
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserQuestProgress {
  id: string;
  userId: string;
  questId: string;
  progress: Record<string, any>;  // Progress tracking for the quest
  isCompleted: boolean;
  completedAt?: Date;
  isRewardClaimed: boolean;
  rewardClaimedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export enum QuestRewardType {
  FEATURE_ACCESS = 'feature_access',
  BADGE = 'badge',
  COINS = 'coins',
  SPECIAL_ITEM = 'special_item',
  SUBSCRIPTION = 'subscription'
}