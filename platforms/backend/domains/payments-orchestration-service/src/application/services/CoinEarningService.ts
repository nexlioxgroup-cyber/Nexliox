import { EconomyService, Transaction as EconomyTransaction, EconomyTransactionRequest } from './EconomyService';
import { WalletRepository } from '@domain/repositories/WalletRepository';
import { TransactionRepository } from '@domain/repositories/TransactionRepository';
import { Wallet } from '@domain/models/Wallet';
import { Transaction } from '@domain/models/Transaction';
import { KycService } from './KycService';

export interface CoinEarningRequest {
  userId: string;
  amount: number;
  source: 'skill_room' | 'referral' | 'achievement' | 'daily_bonus' | 'content_creation' | 'other';
  description: string;
  referenceId?: string;
}

export interface CoinRedemptionRequest {
  userId: string;
  amount: number;
  targetCurrency: string;
  description: string;
}

export interface SkillRoomPaymentRequest {
  userId: string;
  roomId: string;
  amount: number;
  currency: string;
  skillType: string;
  description: string;
}

export interface NexMartPaymentRequest {
  userId: string;
  orderId: string;
  amount: number;
  currency: string;
  description: string;
}

export interface ProLinkPaymentRequest {
  userId: string;
  serviceId: string;
  amount: number;
  currency: string;
  description: string;
}

export interface PixoraPaymentRequest {
  userId: string;
  contentId: string;
  amount: number;
  currency: string;
  description: string;
}

export class CoinEarningService {
  private economyService: EconomyService;
  private walletRepository: WalletRepository;
  private transactionRepository: TransactionRepository;
  private kycService: KycService;

  constructor(
    economyService: EconomyService,
    walletRepository: WalletRepository,
    transactionRepository: TransactionRepository,
    kycService: KycService
  ) {
    this.economyService = economyService;
    this.walletRepository = walletRepository;
    this.transactionRepository = transactionRepository;
    this.kycService = kycService;
  }

  /**
   * Award coins to a user for various activities
   */
  async awardCoins(request: CoinEarningRequest): Promise<EconomyTransaction> {
    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // Create a credit transaction for coin earnings
    const transactionRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: request.amount,
      currency: 'COINS', // Using COINS as the currency for the coin economy
      description: `Coin earnings from ${request.source}: ${request.description}`,
      type: 'credit',
      referenceId: request.referenceId
    };

    // Use the existing economy service to process the transaction
    return await this.economyService.processTransaction(transactionRequest);
  }

  /**
   * Convert coins to INR (or other currencies) - FR-E2
   */
  async redeemCoins(request: CoinRedemptionRequest): Promise<EconomyTransaction> {
    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'full' // Higher KYC level for currency conversion
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // First, debit the coins from the user's wallet
    const debitRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: request.amount,
      currency: 'COINS',
      description: `Coin redemption to ${request.targetCurrency}: ${request.description}`,
      type: 'debit'
    };

    const debitTransaction = await this.economyService.processTransaction(debitRequest);

    // Then, credit the target currency to the user's wallet
    const creditRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: this.convertCoinsToCurrency(request.amount, request.targetCurrency),
      currency: request.targetCurrency,
      description: `Coin redemption from COINS to ${request.targetCurrency}: ${request.description}`,
      type: 'credit'
    };

    const creditTransaction = await this.economyService.processTransaction(creditRequest);

    // For this implementation, we'll return the credit transaction as the main result
    return creditTransaction;
  }

  /**
   * Process payment for paid skill rooms - FR-E3
   */
  async processSkillRoomPayment(request: SkillRoomPaymentRequest): Promise<EconomyTransaction> {
    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // Process the payment for the skill room
    const transactionRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: request.amount,
      currency: request.currency,
      description: `Payment for skill room ${request.roomId} (${request.skillType}): ${request.description}`,
      type: 'debit',
      referenceId: `skill_room_${request.roomId}`
    };

    return await this.economyService.processTransaction(transactionRequest);
  }

  /**
   * Process NexMart payment - FR-NEX1
   */
  async processNexMartPayment(request: NexMartPaymentRequest): Promise<EconomyTransaction> {
    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    const transactionRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: request.amount,
      currency: request.currency,
      description: `NexMart payment for order ${request.orderId}: ${request.description}`,
      type: 'debit',
      referenceId: `nexmart_${request.orderId}`
    };

    return await this.economyService.processTransaction(transactionRequest);
  }

  /**
   * Process ProLink payment - FR-PRO1
   */
  async processProLinkPayment(request: ProLinkPaymentRequest): Promise<EconomyTransaction> {
    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    const transactionRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: request.amount,
      currency: request.currency,
      description: `ProLink service payment for ${request.serviceId}: ${request.description}`,
      type: 'debit',
      referenceId: `prolink_${request.serviceId}`
    };

    return await this.economyService.processTransaction(transactionRequest);
  }

  /**
   * Process Pixora payment - FR-PIX1
   */
  async processPixoraPayment(request: PixoraPaymentRequest): Promise<EconomyTransaction> {
    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    const transactionRequest: EconomyTransactionRequest = {
      userId: request.userId,
      amount: request.amount,
      currency: request.currency,
      description: `Pixora payment for content ${request.contentId}: ${request.description}`,
      type: 'debit',
      referenceId: `pixora_${request.contentId}`
    };

    return await this.economyService.processTransaction(transactionRequest);
  }

  /**
   * Get user's coin balance
   */
  async getUserCoinBalance(userId: string): Promise<number> {
    const walletBalance = await this.economyService.getWalletBalance(userId, 'COINS');
    return walletBalance.availableBalance;
  }

  /**
   * Convert coins to target currency (simplified conversion logic)
   */
  private convertCoinsToCurrency(coins: number, targetCurrency: string): number {
    // This is a simplified conversion - in a real implementation, 
    // this would use real exchange rates and business logic
    let conversionRate = 1; // Default 1:1 conversion

    if (targetCurrency.toUpperCase() === 'INR') {
      // Example: 100 coins = 1 INR (adjust based on business requirements)
      conversionRate = 0.01;
    } else if (targetCurrency.toUpperCase() === 'USD') {
      // Example: 7500 coins = 1 USD (adjust based on business requirements)
      conversionRate = 0.000133;
    }

    return coins * conversionRate;
  }
}