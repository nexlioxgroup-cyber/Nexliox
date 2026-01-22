import { Payout, PayoutStatus, PayoutMethod, UserCoinsBalance } from '../../domain/models';
import { PayoutService } from './PayoutService';
import { PayoutRepository } from '../../domain/repositories/PayoutRepository';
import { CoinEarningsService } from './CoinEarningsService';
import { UserCoinsBalanceRepository } from '../../domain/repositories/UserCoinsBalanceRepository';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const payoutRequestsCounter = meter.createCounter('payout_requests_total', {
  description: 'Total number of payout requests'
});

const payoutCompletedCounter = meter.createCounter('payouts_completed_total', {
  description: 'Total number of completed payouts'
});

const payoutFailedCounter = meter.createCounter('payouts_failed_total', {
  description: 'Total number of failed payouts'
});

export class PayoutServiceImpl implements PayoutService {
  constructor(
    private payoutRepository: PayoutRepository,
    private coinEarningsService: CoinEarningsService,
    private userCoinsBalanceRepository: UserCoinsBalanceRepository
  ) {}

  async requestPayout(userId: string, amount: number, payoutMethod: string, payoutMethodDetails?: Record<string, any>): Promise<Payout> {
    // Validate the payout request
    const validation = await this.validatePayoutRequest(userId, amount, payoutMethod);
    if (!validation.isValid) {
      throw new Error(validation.message || 'Invalid payout request');
    }

    // Check if user has sufficient coins
    const userBalance = await this.userCoinsBalanceRepository.findByUserId(userId);
    if (!userBalance || userBalance.availableCoins < amount) {
      throw new Error(`Insufficient coins for payout. Available: ${userBalance?.availableCoins || 0}, Requested: ${amount}`);
    }

    // Convert coins to INR (assuming 1 coin = 0.1 INR, adjust as needed)
    const inrAmount = amount * 0.1;

    // Create the payout record
    const payout = await this.payoutRepository.create({
      userId,
      amount: inrAmount,
      currency: 'INR',
      payoutMethod,
      payoutMethodDetails,
      status: PayoutStatus.PENDING
    });

    // Record metrics
    payoutRequestsCounter.add(1, { 
      payout_method: payoutMethod,
      user_id: userId 
    });

    return payout;
  }

  async getPayoutById(payoutId: string): Promise<Payout | null> {
    return this.payoutRepository.findById(payoutId);
  }

  async getUserPayouts(userId: string): Promise<Payout[]> {
    return this.payoutRepository.findByUserId(userId);
  }

  async processPayout(payoutId: string): Promise<Payout> {
    const payout = await this.payoutRepository.findById(payoutId);
    
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }
    
    if (payout.status !== PayoutStatus.PENDING) {
      throw new Error(`Payout is not in pending status. Current status: ${payout.status}`);
    }

    // Update payout status to processing
    const updatedPayout = await this.payoutRepository.update(payoutId, {
      status: PayoutStatus.PROCESSING,
      processedAt: new Date()
    });

    // Here you would typically integrate with a payment gateway
    // For now, we'll simulate the integration with payments-orchestration-service
    await this.processPayoutWithExternalService(updatedPayout);

    return updatedPayout;
  }

  async completePayout(payoutId: string, transactionId?: string): Promise<Payout> {
    const payout = await this.payoutRepository.findById(payoutId);
    
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }
    
    if (payout.status !== PayoutStatus.PROCESSING) {
      throw new Error(`Payout is not in processing status. Current status: ${payout.status}`);
    }

    // Update payout status to completed
    const updatedPayout = await this.payoutRepository.update(payoutId, {
      status: PayoutStatus.COMPLETED,
      transactionId,
      completedAt: new Date()
    });

    // Record metrics
    payoutCompletedCounter.add(1, { 
      payout_method: payout.payoutMethod,
      user_id: payout.userId 
    });

    return updatedPayout;
  }

  async failPayout(payoutId: string, failureReason?: string): Promise<Payout> {
    const payout = await this.payoutRepository.findById(payoutId);
    
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }
    
    if (payout.status !== PayoutStatus.PROCESSING) {
      throw new Error(`Payout is not in processing status. Current status: ${payout.status}`);
    }

    // Update payout status to failed
    const updatedPayout = await this.payoutRepository.update(payoutId, {
      status: PayoutStatus.FAILED,
      failureReason
    });

    // Record metrics
    payoutFailedCounter.add(1, { 
      payout_method: payout.payoutMethod,
      user_id: payout.userId 
    });

    return updatedPayout;
  }

  async cancelPayout(payoutId: string): Promise<Payout> {
    const payout = await this.payoutRepository.findById(payoutId);
    
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }
    
    if (payout.status !== PayoutStatus.PENDING) {
      throw new Error(`Payout cannot be cancelled. Current status: ${payout.status}`);
    }

    // Update payout status to cancelled
    const updatedPayout = await this.payoutRepository.update(payoutId, {
      status: PayoutStatus.CANCELLED
    });

    return updatedPayout;
  }

  async validatePayoutRequest(userId: string, amount: number, payoutMethod: string): Promise<{isValid: boolean, message?: string}> {
    // Check if amount is positive
    if (amount <= 0) {
      return { isValid: false, message: 'Payout amount must be positive' };
    }

    // Check if amount is sufficient (minimum payout amount)
    if (amount < 100) { // Minimum 100 coins (equivalent to 10 INR)
      return { isValid: false, message: 'Minimum payout amount is 100 coins (10 INR)' };
    }

    // Check if payout method is valid
    const validMethods = Object.values(PayoutMethod);
    if (!validMethods.includes(payoutMethod as PayoutMethod)) {
      return { isValid: false, message: `Invalid payout method: ${payoutMethod}` };
    }

    // Check if user has sufficient coins
    const userBalance = await this.userCoinsBalanceRepository.findByUserId(userId);
    if (!userBalance || userBalance.availableCoins < amount) {
      return { isValid: false, message: `Insufficient coins. Available: ${userBalance?.availableCoins || 0}, Requested: ${amount}` };
    }

    return { isValid: true };
  }

  private async processPayoutWithExternalService(payout: Payout): Promise<void> {
    try {
      // This would typically call the payments-orchestration-service
      // For now, we'll simulate the call
      console.log(`Processing payout for user ${payout.userId} via ${payout.payoutMethod}`);
      
      // In a real implementation, you would call the external service like:
      /*
      const response = await fetch(`${process.env.PAYMENTS_ORCHESTRATION_SERVICE_URL}/payouts/process`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${process.env.PAYMENTS_ORCHESTRATION_SERVICE_TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payoutId: payout.id,
          userId: payout.userId,
          amount: payout.amount,
          currency: payout.currency,
          method: payout.payoutMethod,
          details: payout.payoutMethodDetails
        })
      });
      */
      
      // Simulate successful processing
      setTimeout(async () => {
        await this.completePayout(payout.id, `TXN_${Date.now()}`);
      }, 2000); // Simulate 2 seconds processing time
    } catch (error: any) {
      console.error('Error processing payout with external service:', error);
      await this.failPayout(payout.id, error.message || 'External service error');
    }
  }
}