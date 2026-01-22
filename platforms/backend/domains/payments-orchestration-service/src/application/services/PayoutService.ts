import { PayoutEntity } from '@domain/models/Payout';
import { PayoutRepository } from '@domain/repositories/PayoutRepository';
import { KycService, KycVerificationError } from './KycService';

export interface CreatePayoutRequest {
  userId: string;
  payoutRef: string;
  amount: number;
  currency: string;
  scheduledAt: Date;
  riskLevel?: 'low' | 'high';
}

export interface InitiatePayoutRequest {
  userId: string;
  amount: number;
  currency: string;
  riskLevel?: 'low' | 'high';
}

export class PayoutService {
  private payoutRepository: PayoutRepository;
  private kycService: KycService;

  constructor(payoutRepository: PayoutRepository, kycService: KycService) {
    this.payoutRepository = payoutRepository;
    this.kycService = kycService;
  }

  async createPayout(request: CreatePayoutRequest): Promise<PayoutEntity> {
    // Verify KYC before creating payout
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error) {
      if (error instanceof KycVerificationError) {
        throw new Error(`KYC verification failed: ${error.message}`);
      }
      throw error;
    }

    const payout = PayoutEntity.create(
      request.userId,
      request.payoutRef,
      request.amount,
      request.currency,
      request.scheduledAt,
      request.riskLevel || 'low'
    );

    await this.payoutRepository.save(payout);
    return payout;
  }

  async initiatePayout(request: InitiatePayoutRequest): Promise<PayoutEntity> {
    // Verify KYC before initiating payout
    try {
      await this.kycService.verifyUserKyc({
        userId: request.userId,
        requiredLevel: 'basic'
      });
    } catch (error) {
      if (error instanceof KycVerificationError) {
        throw new Error(`KYC verification failed: ${error.message}`);
      }
      throw error;
    }

    const payout = PayoutEntity.create(
      request.userId,
      `payout_${Date.now()}`,
      request.amount,
      request.currency,
      new Date(),
      request.riskLevel || 'low'
    );

    await this.payoutRepository.save(payout);
    return payout;
  }

  async processPayout(payoutId: string): Promise<PayoutEntity> {
    const payout = await this.payoutRepository.findById(payoutId);
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }

    // Convert database object to domain entity
    const payoutEntity = new PayoutEntity(
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt
    );

    // Verify KYC before processing payout
    try {
      await this.kycService.verifyUserKyc({
        userId: payout.userId,
        requiredLevel: 'basic'
      });
    } catch (error) {
      if (error instanceof KycVerificationError) {
        throw new Error(`KYC verification failed: ${error.message}`);
      }
      throw error;
    }

    payoutEntity.process();
    
    // Update in database
    await this.payoutRepository.save(payoutEntity);
    
    return payoutEntity;
  }

  async completePayout(payoutId: string): Promise<PayoutEntity> {
    const payout = await this.payoutRepository.findById(payoutId);
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }

    // Convert database object to domain entity
    const payoutEntity = new PayoutEntity(
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt
    );

    payoutEntity.complete();
    
    // Update in database
    await this.payoutRepository.save(payoutEntity);
    
    return payoutEntity;
  }

  async failPayout(payoutId: string): Promise<PayoutEntity> {
    const payout = await this.payoutRepository.findById(payoutId);
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }

    // Convert database object to domain entity
    const payoutEntity = new PayoutEntity(
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt
    );

    payoutEntity.fail();
    
    // Update in database
    await this.payoutRepository.save(payoutEntity);
    
    return payoutEntity;
  }

  async cancelPayout(payoutId: string): Promise<PayoutEntity> {
    const payout = await this.payoutRepository.findById(payoutId);
    if (!payout) {
      throw new Error(`Payout with ID ${payoutId} not found`);
    }

    // Convert database object to domain entity
    const payoutEntity = new PayoutEntity(
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt
    );

    payoutEntity.cancel();
    
    // Update in database
    await this.payoutRepository.save(payoutEntity);
    
    return payoutEntity;
  }

  async getPayout(payoutId: string): Promise<PayoutEntity | null> {
    const payout = await this.payoutRepository.findById(payoutId);
    if (!payout) {
      return null;
    }

    // Convert database object to domain entity
    return new PayoutEntity(
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt
    );
  }

  async getUserPayouts(userId: string): Promise<PayoutEntity[]> {
    const payouts = await this.payoutRepository.findByUserId(userId);
    return payouts.map(payout => new PayoutEntity(
      payout.id,
      payout.userId,
      payout.payoutRef,
      payout.status,
      payout.scheduledAt,
      payout.completedAt,
      payout.amount,
      payout.currency,
      payout.riskLevel,
      payout.createdAt,
      payout.updatedAt
    ));
  }

  async getAllPayouts(): Promise<PayoutEntity[]> {
    // This would need a findAll method in the repository
    // For now, we'll return an empty array
    return [];
  }
}