import { CoinEarning, UpdateCoinsRequest, UserCoinsBalance } from '../../domain/models';

export interface CoinEarningsService {
  // Earn coins for a user
  earnCoins(request: UpdateCoinsRequest): Promise<CoinEarning>;
  
  // Get coin earnings for a user
  getUserEarnings(userId: string, limit?: number, offset?: number): Promise<CoinEarning[]>;
  
  // Get user's coin balance
  getUserBalance(userId: string): Promise<UserCoinsBalance | null>;
  
  // Update user's coin balance (add or subtract)
  updateUserBalance(request: UpdateCoinsRequest): Promise<UserCoinsBalance>;
  
  // Get total coins earned by a user
  getTotalEarnings(userId: string): Promise<number>;
  
  // Get earnings by source type
  getEarningsBySource(userId: string, sourceType: string): Promise<CoinEarning[]>;
}