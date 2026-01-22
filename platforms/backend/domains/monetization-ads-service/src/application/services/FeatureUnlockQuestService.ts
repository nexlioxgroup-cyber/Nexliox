import { FeatureUnlockQuest, UserQuestProgress } from '../../domain/models';

export interface FeatureUnlockQuestService {
  // Create a new quest
  createQuest(questName: string, description: string, rewardType: string, rewardValue: string, requiredActions: Record<string, any>): Promise<FeatureUnlockQuest>;
  
  // Get all active quests
  getActiveQuests(): Promise<FeatureUnlockQuest[]>;
  
  // Get quest by ID
  getQuestById(questId: string): Promise<FeatureUnlockQuest | null>;
  
  // Start a quest for a user
  startQuest(userId: string, questId: string): Promise<UserQuestProgress>;
  
  // Update quest progress for a user
  updateQuestProgress(userId: string, questId: string, progressUpdate: Record<string, any>): Promise<UserQuestProgress>;
  
  // Complete a quest for a user
  completeQuest(userId: string, questId: string): Promise<UserQuestProgress>;
  
  // Get user's quest progress
  getUserQuestProgress(userId: string): Promise<UserQuestProgress[]>;
  
  // Claim reward for completed quest
  claimQuestReward(userId: string, questId: string): Promise<{success: boolean, message?: string}>;
  
  // Check if user has completed a quest
  hasUserCompletedQuest(userId: string, questId: string): Promise<boolean>;
}