import { UserReward, RewardType } from '../../domain/models';
import { UserRewardsService } from './UserRewardsService';
import { UserRewardRepository } from '../../domain/repositories/UserRewardRepository';

export class UserRewardsServiceImpl implements UserRewardsService {
  constructor(
    private userRewardRepository: UserRewardRepository
  ) {}

  async createReward(userId: string, rewardType: string, rewardName: string, rewardValue: string, description?: string): Promise<UserReward> {
    return this.userRewardRepository.create({
      userId,
      rewardType,
      rewardName,
      rewardValue,
      rewardDescription: description,
      claimed: false,
      metadata: {}
    });
  }

  async getUserRewards(userId: string, claimed?: boolean): Promise<UserReward[]> {
    if (claimed !== undefined) {
      return this.userRewardRepository.findByUserIdAndClaimStatus(userId, claimed);
    }
    return this.userRewardRepository.findByUserId(userId);
  }

  async claimReward(rewardId: string, userId: string): Promise<UserReward> {
    const reward = await this.userRewardRepository.findById(rewardId);
    
    if (!reward) {
      throw new Error(`Reward with ID ${rewardId} not found`);
    }
    
    if (reward.userId !== userId) {
      throw new Error('Unauthorized: User does not own this reward');
    }
    
    if (reward.claimed) {
      throw new Error('Reward already claimed');
    }
    
    if (reward.expiresAt && reward.expiresAt < new Date()) {
      throw new Error('Reward has expired');
    }
    
    return this.userRewardRepository.update(rewardId, {
      claimed: true,
      claimedAt: new Date()
    });
  }

  async getUnclaimedRewards(userId: string): Promise<UserReward[]> {
    return this.userRewardRepository.findByUserIdAndClaimStatus(userId, false);
  }

  async awardBadge(userId: string, badgeName: string, description?: string): Promise<UserReward> {
    return this.createReward(
      userId,
      RewardType.BADGE,
      badgeName,
      badgeName,
      description
    );
  }

  async awardCoinBonus(userId: string, amount: number, reason: string): Promise<UserReward> {
    return this.createReward(
      userId,
      RewardType.COIN_BONUS,
      `Coin Bonus: ${reason}`,
      amount.toString(),
      `Bonus of ${amount} coins for ${reason}`
    );
  }
}