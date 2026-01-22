import { UserReward } from '../../domain/models';

export interface UserRewardsService {
  // Create a new reward for a user
  createReward(userId: string, rewardType: string, rewardName: string, rewardValue: string, description?: string): Promise<UserReward>;
  
  // Get rewards for a user
  getUserRewards(userId: string, claimed?: boolean): Promise<UserReward[]>;
  
  // Claim a reward
  claimReward(rewardId: string, userId: string): Promise<UserReward>;
  
  // Get unclaimed rewards for a user
  getUnclaimedRewards(userId: string): Promise<UserReward[]>;
  
  // Award badge reward
  awardBadge(userId: string, badgeName: string, description?: string): Promise<UserReward>;
  
  // Award coin bonus
  awardCoinBonus(userId: string, amount: number, reason: string): Promise<UserReward>;
}