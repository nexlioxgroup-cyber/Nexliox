import { FeatureUnlockQuest, UserQuestProgress } from '../models';

export interface FeatureUnlockQuestRepository {
  createQuest(quest: Omit<FeatureUnlockQuest, 'id' | 'createdAt' | 'updatedAt'>): Promise<FeatureUnlockQuest>;
  findQuestById(id: string): Promise<FeatureUnlockQuest | null>;
  findActiveQuests(): Promise<FeatureUnlockQuest[]>;
  updateQuest(id: string, updates: Partial<FeatureUnlockQuest>): Promise<FeatureUnlockQuest>;
  deleteQuest(id: string): Promise<void>;
  
  createUserQuestProgress(progress: Omit<UserQuestProgress, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserQuestProgress>;
  findUserQuestProgress(userId: string): Promise<UserQuestProgress[]>;
  findUserQuestProgressById(id: string): Promise<UserQuestProgress | null>;
  findUserQuestProgressByUserAndQuest(userId: string, questId: string): Promise<UserQuestProgress | null>;
  updateUserQuestProgress(id: string, updates: Partial<UserQuestProgress>): Promise<UserQuestProgress>;
  deleteUserQuestProgress(id: string): Promise<void>;
}