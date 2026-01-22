import { FeatureUnlockQuest, UserQuestProgress, QuestRewardType, UserReward, RewardType } from '../../domain/models';
import { FeatureUnlockQuestService } from './FeatureUnlockQuestService';
import { FeatureUnlockQuestRepository } from '../../domain/repositories/FeatureUnlockQuestRepository';
import { UserRewardsService } from './UserRewardsService';
import { CoinEarningsService } from './CoinEarningsService';
import { UserRewardRepository } from '../../domain/repositories/UserRewardRepository';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const questCompletionsCounter = meter.createCounter('quest_completions_total', {
  description: 'Total number of quest completions'
});

const questRewardsClaimedCounter = meter.createCounter('quest_rewards_claimed_total', {
  description: 'Total number of quest rewards claimed'
});

export class FeatureUnlockQuestServiceImpl implements FeatureUnlockQuestService {
  constructor(
    private featureUnlockQuestRepository: FeatureUnlockQuestRepository,
    private userRewardsService: UserRewardsService,
    private coinEarningsService: CoinEarningsService,
    private userRewardRepository: UserRewardRepository
  ) {}

  async createQuest(questName: string, description: string, rewardType: string, rewardValue: string, requiredActions: Record<string, any>): Promise<FeatureUnlockQuest> {
    return this.featureUnlockQuestRepository.createQuest({
      questName,
      description,
      rewardType,
      rewardValue,
      requiredActions,
      isActive: true
    });
  }

  async getActiveQuests(): Promise<FeatureUnlockQuest[]> {
    return this.featureUnlockQuestRepository.findActiveQuests();
  }

  async getQuestById(questId: string): Promise<FeatureUnlockQuest | null> {
    return this.featureUnlockQuestRepository.findQuestById(questId);
  }

  async startQuest(userId: string, questId: string): Promise<UserQuestProgress> {
    const quest = await this.featureUnlockQuestRepository.findQuestById(questId);
    if (!quest) {
      throw new Error(`Quest with ID ${questId} not found`);
    }

    if (!quest.isActive) {
      throw new Error('Quest is not active');
    }

    // Check if user has already started this quest
    const existingProgress = await this.featureUnlockQuestRepository.findUserQuestProgressByUserAndQuest(userId, questId);
    if (existingProgress) {
      // If the quest is already completed, don't allow starting again
      if (existingProgress.isCompleted) {
        throw new Error('Quest already completed');
      }
      // Otherwise, return the existing progress
      return existingProgress;
    }

    // Create new progress record
    return this.featureUnlockQuestRepository.createUserQuestProgress({
      userId,
      questId,
      progress: {},
      isCompleted: false,
      completedAt: undefined,
      isRewardClaimed: false,
      rewardClaimedAt: undefined
    });
  }

  async updateQuestProgress(userId: string, questId: string, progressUpdate: Record<string, any>): Promise<UserQuestProgress> {
    const quest = await this.featureUnlockQuestRepository.findQuestById(questId);
    if (!quest) {
      throw new Error(`Quest with ID ${questId} not found`);
    }

    let progress = await this.featureUnlockQuestRepository.findUserQuestProgressByUserAndQuest(userId, questId);
    if (!progress) {
      throw new Error(`User has not started quest ${questId}`);
    }

    // Update progress
    const updatedProgress = {
      ...progress.progress,
      ...progressUpdate
    };

    // Check if quest is completed based on required actions
    const isCompleted = this.checkIfQuestCompleted(quest.requiredActions, updatedProgress);

    progress = await this.featureUnlockQuestRepository.updateUserQuestProgress(progress.id, {
      progress: updatedProgress,
      isCompleted,
      completedAt: isCompleted ? new Date() : undefined
    });

    // If quest is completed, record metrics
    if (isCompleted) {
      questCompletionsCounter.add(1, { 
        quest_id: questId,
        user_id: userId 
      });
    }

    return progress;
  }

  async completeQuest(userId: string, questId: string): Promise<UserQuestProgress> {
    const quest = await this.featureUnlockQuestRepository.findQuestById(questId);
    if (!quest) {
      throw new Error(`Quest with ID ${questId} not found`);
    }

    let progress = await this.featureUnlockQuestRepository.findUserQuestProgressByUserAndQuest(userId, questId);
    if (!progress) {
      throw new Error(`User has not started quest ${questId}`);
    }

    // Mark quest as completed
    progress = await this.featureUnlockQuestRepository.updateUserQuestProgress(progress.id, {
      isCompleted: true,
      completedAt: new Date()
    });

    // Record metrics
    questCompletionsCounter.add(1, { 
      quest_id: questId,
      user_id: userId 
    });

    return progress;
  }

  async getUserQuestProgress(userId: string): Promise<UserQuestProgress[]> {
    return this.featureUnlockQuestRepository.findUserQuestProgress(userId);
  }

  async claimQuestReward(userId: string, questId: string): Promise<{success: boolean, message?: string}> {
    const quest = await this.featureUnlockQuestRepository.findQuestById(questId);
    if (!quest) {
      return { success: false, message: `Quest with ID ${questId} not found` };
    }

    const progress = await this.featureUnlockQuestRepository.findUserQuestProgressByUserAndQuest(userId, questId);
    if (!progress) {
      return { success: false, message: 'User has not started this quest' };
    }

    if (!progress.isCompleted) {
      return { success: false, message: 'Quest is not completed yet' };
    }

    if (progress.isRewardClaimed) {
      return { success: false, message: 'Reward already claimed' };
    }

    try {
      // Award the reward based on the quest configuration
      let reward: UserReward;
      
      switch (quest.rewardType) {
        case QuestRewardType.COINS:
          // Award coin bonus
          const coinAmount = parseInt(quest.rewardValue);
          reward = await this.userRewardsService.awardCoinBonus(userId, coinAmount, `Quest completion: ${quest.questName}`);
          
          // Also directly add coins to user's balance
          await this.coinEarningsService.earnCoins({
            userId,
            amount: coinAmount,
            reason: `Quest completion: ${quest.questName}`,
            sourceType: 'quest_completion',
            sourceId: questId
          });
          break;
          
        case QuestRewardType.BADGE:
          reward = await this.userRewardsService.awardBadge(userId, quest.rewardValue, `Completed quest: ${quest.questName}`);
          break;
          
        case QuestRewardType.FEATURE_ACCESS:
          // For feature access, we could create a special reward
          reward = await this.userRewardsService.createReward(
            userId,
            RewardType.SPECIAL_ACCESS,
            `Feature Unlock: ${quest.rewardValue}`,
            quest.rewardValue,
            `Unlocked feature via quest: ${quest.questName}`
          );
          break;
          
        default:
          // For other reward types, create a generic reward
          reward = await this.userRewardsService.createReward(
            userId,
            quest.rewardType as RewardType,
            `Quest Reward: ${quest.questName}`,
            quest.rewardValue,
            `Reward for completing quest: ${quest.questName}`
          );
          break;
      }

      // Mark reward as claimed
      await this.featureUnlockQuestRepository.updateUserQuestProgress(progress.id, {
        isRewardClaimed: true,
        rewardClaimedAt: new Date()
      });

      // Record metrics
      questRewardsClaimedCounter.add(1, { 
        quest_id: questId,
        user_id: userId,
        reward_type: quest.rewardType
      });

      return { success: true };
    } catch (error) {
      return { success: false, message: `Failed to claim reward: ${(error as Error).message}` };
    }
  }

  async hasUserCompletedQuest(userId: string, questId: string): Promise<boolean> {
    const progress = await this.featureUnlockQuestRepository.findUserQuestProgressByUserAndQuest(userId, questId);
    return progress !== null && progress.isCompleted;
  }

  private checkIfQuestCompleted(requiredActions: Record<string, any>, currentProgress: Record<string, any>): boolean {
    // This is a simple implementation - in a real system you might want more complex logic
    for (const [action, requiredCount] of Object.entries(requiredActions)) {
      const currentCount = currentProgress[action] || 0;
      if (currentCount < requiredCount) {
        return false;
      }
    }
    return true;
  }
}