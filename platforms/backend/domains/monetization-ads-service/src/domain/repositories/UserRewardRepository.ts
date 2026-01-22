import { UserReward } from '../models';

export interface UserRewardRepository {
  create(userReward: Omit<UserReward, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserReward>;
  findById(id: string): Promise<UserReward | null>;
  findByUserId(userId: string): Promise<UserReward[]>;
  findByUserIdAndClaimStatus(userId: string, claimed: boolean): Promise<UserReward[]>;
  update(id: string, updates: Partial<UserReward>): Promise<UserReward>;
  delete(id: string): Promise<void>;
}