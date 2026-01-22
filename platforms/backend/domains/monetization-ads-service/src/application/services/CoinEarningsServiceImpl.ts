import { CoinEarning, UpdateCoinsRequest, UserCoinsBalance, CoinSourceType } from '../../domain/models';
import { CoinEarningsService } from './CoinEarningsService';
import { UserCoinsBalanceRepository } from '../../domain/repositories/UserCoinsBalanceRepository';
import { CoinEarningRepository } from '../../domain/repositories/CoinEarningRepository';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const coinsEarnedCounter = meter.createCounter('coins_earned_total', {
  description: 'Total number of coins earned by users'
});

const coinsSpentCounter = meter.createCounter('coins_spent_total', {
  description: 'Total number of coins spent by users'
});

export class CoinEarningsServiceImpl implements CoinEarningsService {
  constructor(
    private userCoinsBalanceRepository: UserCoinsBalanceRepository,
    private coinEarningRepository: CoinEarningRepository
  ) {}

  async earnCoins(request: UpdateCoinsRequest): Promise<CoinEarning> {
    if (request.amount <= 0) {
      throw new Error('Amount must be positive for earning coins');
    }

    // Create the coin earning record
    const coinEarning = await this.coinEarningRepository.create({
      userId: request.userId,
      amount: request.amount,
      reason: request.reason,
      sourceType: request.sourceType,
      sourceId: request.sourceId,
      metadata: request.metadata
    });

    // Update the user's balance
    await this.updateUserBalance(request);

    // Record metrics
    coinsEarnedCounter.add(request.amount, { 
      source_type: request.sourceType,
      user_id: request.userId 
    });

    return coinEarning;
  }

  async getUserEarnings(userId: string, limit: number = 50, offset: number = 0): Promise<CoinEarning[]> {
    return this.coinEarningRepository.findByUserId(userId, limit, offset);
  }

  async getUserBalance(userId: string): Promise<UserCoinsBalance | null> {
    return this.userCoinsBalanceRepository.findByUserId(userId);
  }

  async updateUserBalance(request: UpdateCoinsRequest): Promise<UserCoinsBalance> {
    // Get current balance or create a new one if it doesn't exist
    let userBalance = await this.userCoinsBalanceRepository.findByUserId(request.userId);
    
    if (!userBalance) {
      // Create a new balance record
      userBalance = await this.userCoinsBalanceRepository.create({
        userId: request.userId,
        totalCoins: 0,
        availableCoins: 0,
        lockedCoins: 0
      });
    }

    // Update the balances based on the request
    const totalCoins = userBalance.totalCoins + request.amount;
    let availableCoins = userBalance.availableCoins;
    
    if (request.amount > 0) {
      // Adding coins - increase available coins
      availableCoins += request.amount;
    } else {
      // Spending coins - decrease available coins
      availableCoins += request.amount; // request.amount is negative for spending
      coinsSpentCounter.add(Math.abs(request.amount), { 
        source_type: request.sourceType,
        user_id: request.userId 
      });
    }

    // Ensure available coins don't go negative
    if (availableCoins < 0) {
      throw new Error(`Insufficient coins for user ${request.userId}. Available: ${userBalance.availableCoins}, Requested: ${Math.abs(request.amount)}`);
    }

    // Update the balance record
    const updatedBalance = await this.userCoinsBalanceRepository.update(userBalance.id, {
      totalCoins,
      availableCoins,
      lockedCoins: userBalance.lockedCoins // We're not changing locked coins in this method
    });

    return updatedBalance;
  }

  async getTotalEarnings(userId: string): Promise<number> {
    return this.coinEarningRepository.getTotalEarningsByUserId(userId);
  }

  async getEarningsBySource(userId: string, sourceType: string): Promise<CoinEarning[]> {
    return this.coinEarningRepository.findByUserIdAndSource(userId, sourceType);
  }
}