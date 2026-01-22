import { PayoutService } from './PayoutService';
import { PayoutEntity } from '@domain/models/Payout';
import { PayoutRepository } from '@domain/repositories/PayoutRepository';
import { KycService } from './KycService';

// Define currency types and wallet interfaces
export interface Wallet {
  id: string;
  userId: string;
  currency: string;
  balance: number;
  reservedBalance: number; // For pending transactions
  createdAt: Date;
  updatedAt: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  walletId: string;
  type: 'credit' | 'debit' | 'transfer' | 'payout';
  amount: number;
  currency: string;
  description: string;
  referenceId?: string; // External reference ID
  status: 'pending' | 'completed' | 'failed' | 'reversed';
  createdAt: Date;
  updatedAt: Date;
}

export interface EconomyTransactionRequest {
  userId: string;
  amount: number;
  currency: string;
  description: string;
  type: 'credit' | 'debit' | 'transfer' | 'payout';
  referenceId?: string;
}

export interface EconomyTransferRequest {
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
  description: string;
}

export interface EconomyPayoutRequest {
  userId: string;
  amount: number;
  currency: string;
  description: string;
}

export interface EconomyWalletBalance {
  userId: string;
  totalBalance: number;
  availableBalance: number;
  reservedBalance: number;
  currency: string;
}

export interface EconomyUserWallets {
  userId: string;
  wallets: EconomyWalletBalance[];
}

export class EconomyService {
  private payoutService: PayoutService;
  private payoutRepository: PayoutRepository;
  private kycService: KycService;

  constructor(
    payoutService: PayoutService,
    payoutRepository: PayoutRepository,
    kycService: KycService
  ) {
    this.payoutService = payoutService;
    this.payoutRepository = payoutRepository;
    this.kycService = kycService;
  }

  /**
   * Creates or retrieves a user's wallet for a specific currency
   */
  async getOrCreateWallet(userId: string, currency: string = 'NEX'): Promise<Wallet> {
    // In a real implementation, this would call a WalletRepository
    // For now, we'll create a mock wallet entity
    const walletId = `wallet_${userId}_${currency}`;
    return {
      id: walletId,
      userId,
      currency,
      balance: 0, // Starting balance
      reservedBalance: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Retrieves a user's wallet balance
   */
  async getWalletBalance(userId: string, currency: string = 'NEX'): Promise<EconomyWalletBalance> {
    const wallet = await this.getOrCreateWallet(userId, currency);
    return {
      userId: wallet.userId,
      totalBalance: wallet.balance,
      availableBalance: wallet.balance - wallet.reservedBalance,
      reservedBalance: wallet.reservedBalance,
      currency: wallet.currency,
    };
  }

  /**
   * Retrieves all wallets for a user
   */
  async getUserWallets(userId: string): Promise<EconomyUserWallets> {
    // For now, return a single wallet for the default currency
    const wallet = await this.getWalletBalance(userId, 'NEX');
    return {
      userId,
      wallets: [wallet],
    };
  }

  /**
   * Credits funds to a user's wallet
   */
  async creditToWallet(userId: string, amount: number, currency: string = 'NEX', description: string, referenceId?: string): Promise<Transaction> {
    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // In a real implementation, this would update the wallet balance in the database
    // and create a transaction record
    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      walletId: `wallet_${userId}_${currency}`,
      type: 'credit',
      amount,
      currency,
      description,
      referenceId,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return transaction;
  }

  /**
   * Debits funds from a user's wallet
   */
  async debitFromWallet(userId: string, amount: number, currency: string = 'NEX', description: string, referenceId?: string): Promise<Transaction> {
    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Get current wallet balance
    const walletBalance = await this.getWalletBalance(userId, currency);
    if (walletBalance.availableBalance < amount) {
      throw new Error(`Insufficient funds. Available: ${walletBalance.availableBalance}, Requested: ${amount}`);
    }

    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // In a real implementation, this would update the wallet balance in the database
    // and create a transaction record
    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      walletId: `wallet_${userId}_${currency}`,
      type: 'debit',
      amount,
      currency,
      description,
      referenceId,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return transaction;
  }

  /**
   * Transfers funds between users
   */
  async transferBetweenUsers(request: EconomyTransferRequest): Promise<{ fromTransaction: Transaction; toTransaction: Transaction }> {
    if (request.amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Verify KYC for both users before processing transfer
    try {
      await this.kycService.verifyUserKyc({
        userId: request.fromUserId,
        requiredLevel: 'basic'
      });
      await this.kycService.verifyUserKyc({
        userId: request.toUserId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // Check if sender has sufficient funds
    const fromWalletBalance = await this.getWalletBalance(request.fromUserId, request.currency);
    if (fromWalletBalance.availableBalance < request.amount) {
      throw new Error(`Insufficient funds. Available: ${fromWalletBalance.availableBalance}, Requested: ${request.amount}`);
    }

    // Create debit transaction for sender
    const fromTransaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: request.fromUserId,
      walletId: `wallet_${request.fromUserId}_${request.currency}`,
      type: 'debit',
      amount: request.amount,
      currency: request.currency,
      description: request.description,
      referenceId: `transfer_${Date.now()}`,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Create credit transaction for recipient
    const toTransaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: request.toUserId,
      walletId: `wallet_${request.toUserId}_${request.currency}`,
      type: 'credit',
      amount: request.amount,
      currency: request.currency,
      description: request.description,
      referenceId: `transfer_${Date.now()}`,
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return { fromTransaction, toTransaction };
  }

  /**
   * Processes a payout request for a user
   */
  async processPayout(request: EconomyPayoutRequest): Promise<PayoutEntity> {
    // Verify KYC before processing payout
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // Check if user has sufficient funds
    const walletBalance = await this.getWalletBalance(request.userId, request.currency);
    if (walletBalance.availableBalance < request.amount) {
      throw new Error(`Insufficient funds for payout. Available: ${walletBalance.availableBalance}, Requested: ${request.amount}`);
    }

    // Create payout request
    const payoutRequest = {
      userId: request.userId,
      payoutRef: `payout_${Date.now()}`,
      amount: request.amount,
      currency: request.currency,
      scheduledAt: new Date(),
      riskLevel: 'low' as const,
    };

    // Create and process the payout
    const payout = await this.payoutService.createPayout(payoutRequest);
    return await this.payoutService.processPayout(payout.id);
  }

  /**
   * Processes a general economy transaction
   */
  async processTransaction(request: EconomyTransactionRequest): Promise<Transaction> {
    switch (request.type) {
      case 'credit':
        return await this.creditToWallet(
          request.userId,
          request.amount,
          request.currency,
          request.description,
          request.referenceId
        );
      case 'debit':
        return await this.debitFromWallet(
          request.userId,
          request.amount,
          request.currency,
          request.description,
          request.referenceId
        );
      default:
        throw new Error(`Unsupported transaction type: ${request.type}`);
    }
  }

  /**
   * Reserves funds for a pending transaction
   */
  async reserveFunds(userId: string, amount: number, currency: string = 'NEX', description: string): Promise<Transaction> {
    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    // Get current wallet balance
    const walletBalance = await this.getWalletBalance(userId, currency);
    if (walletBalance.availableBalance < amount) {
      throw new Error(`Insufficient funds for reservation. Available: ${walletBalance.availableBalance}, Requested: ${amount}`);
    }

    // Verify KYC before processing transaction
    try {
      await this.kycService.verifyUserKyc({
        userId,
        requiredLevel: 'basic'
      });
    } catch (error: any) {
      throw new Error(`KYC verification failed: ${error.message || error}`);
    }

    // In a real implementation, this would update the wallet's reserved balance
    // and create a transaction record
    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId,
      walletId: `wallet_${userId}_${currency}`,
      type: 'debit', // Reservation is a type of debit
      amount,
      currency,
      description,
      referenceId: `reservation_${Date.now()}`,
      status: 'pending', // Reservation is pending
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return transaction;
  }

  /**
   * Releases reserved funds
   */
  async releaseReservedFunds(transactionId: string): Promise<Transaction> {
    // In a real implementation, this would update the wallet's reserved balance
    // and update the transaction record
    const transaction: Transaction = {
      id: transactionId,
      userId: 'unknown', // Would come from the transaction record
      walletId: 'unknown',
      type: 'debit',
      amount: 0, // Would come from the transaction record
      currency: 'NEX',
      description: 'Release of reserved funds',
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return transaction;
  }

  /**
   * Confirms and settles a reserved transaction
   */
  async confirmReservedTransaction(transactionId: string): Promise<Transaction> {
    // In a real implementation, this would finalize the transaction
    // and update the wallet balance accordingly
    const transaction: Transaction = {
      id: transactionId,
      userId: 'unknown', // Would come from the transaction record
      walletId: 'unknown',
      type: 'debit',
      amount: 0, // Would come from the transaction record
      currency: 'NEX',
      description: 'Confirmed transaction',
      status: 'completed',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return transaction;
  }
}

export interface PaymentProcessingRequest {
  userId: string;
  amount: number;
  currency: string;
  paymentMethodId: string;
  description: string;
  externalReferenceId?: string;
}