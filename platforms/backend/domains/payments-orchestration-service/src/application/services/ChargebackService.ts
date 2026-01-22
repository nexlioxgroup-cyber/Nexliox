import { Chargeback, ChargebackEntity, UserChargebackRate } from '@domain/models/Chargeback';
import { ChargebackRepository } from '@domain/repositories/ChargebackRepository';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';
import { DisputeRepository } from '@domain/repositories/DisputeRepository';
import { MetricsService } from '@infrastructure/services/MetricsService';

export interface ChargebackService {
  createChargebackFromDispute(userId: string, paymentIntentId: string, disputeId: string, amount: number, currency: string, reason: string): Promise<Chargeback>;
  resolveChargeback(chargebackId: string): Promise<Chargeback>;
  winChargeback(chargebackId: string): Promise<Chargeback>;
  loseChargeback(chargebackId: string): Promise<Chargeback>;
  getChargebackById(chargebackId: string): Promise<Chargeback | null>;
  getChargebacksByUserId(userId: string): Promise<Chargeback[]>;
  calculateUserChargebackRate(userId: string, days?: number): Promise<UserChargebackRate>;
  getHighRiskUsers(threshold?: number, days?: number): Promise<UserChargebackRate[]>;
  isUserFlagged(userId: string, days?: number): Promise<boolean>;
}

export class ChargebackServiceImpl implements ChargebackService {
  private readonly chargebackRepository: ChargebackRepository;
  private readonly paymentIntentRepository: PaymentIntentRepository;
  private readonly disputeRepository: DisputeRepository;
  private readonly metricsService: MetricsService;
  private readonly defaultDays: number = 30;
  private readonly defaultThreshold: number = 0.01; // 1%

  constructor(
    chargebackRepository: ChargebackRepository,
    paymentIntentRepository: PaymentIntentRepository,
    disputeRepository: DisputeRepository,
    metricsService: MetricsService
  ) {
    this.chargebackRepository = chargebackRepository;
    this.paymentIntentRepository = paymentIntentRepository;
    this.disputeRepository = disputeRepository;
    this.metricsService = metricsService;
  }

  async createChargebackFromDispute(userId: string, paymentIntentId: string, disputeId: string, amount: number, currency: string, reason: string): Promise<Chargeback> {
    // Verify payment intent exists
    const paymentIntent = await this.paymentIntentRepository.findById(paymentIntentId);
    if (!paymentIntent) {
      throw new Error(`Payment intent with ID ${paymentIntentId} not found`);
    }

    // Verify dispute exists
    const dispute = await this.disputeRepository.findById(disputeId);
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Create chargeback
    const chargeback = ChargebackEntity.create(userId, paymentIntentId, disputeId, amount, currency, reason);
    
    // Save chargeback
    await this.chargebackRepository.save(chargeback);
    
    // Record metrics
    this.metricsService.incrementCounter('chargeback.created', 1, { reason, currency });
    this.metricsService.recordHistogram('chargeback.amount', amount, { currency });
    
    return chargeback;
  }

  async resolveChargeback(chargebackId: string): Promise<Chargeback> {
    const chargeback = await this.chargebackRepository.findById(chargebackId);
    if (!chargeback) {
      throw new Error(`Chargeback with ID ${chargebackId} not found`);
    }

    // Resolve chargeback
    const chargebackEntity = new ChargebackEntity(
      chargeback.id,
      chargeback.userId,
      chargeback.paymentIntentId,
      chargeback.disputeId,
      chargeback.amount,
      chargeback.currency,
      chargeback.reason,
      chargeback.status,
      chargeback.createdAt,
      chargeback.updatedAt
    );
    
    chargebackEntity.resolve();
    
    // Save updated chargeback
    await this.chargebackRepository.save(chargebackEntity);
    
    // Record metrics
    this.metricsService.incrementCounter('chargeback.resolved', 1);
    
    return chargebackEntity;
  }

  async winChargeback(chargebackId: string): Promise<Chargeback> {
    const chargeback = await this.chargebackRepository.findById(chargebackId);
    if (!chargeback) {
      throw new Error(`Chargeback with ID ${chargebackId} not found`);
    }

    // Win chargeback
    const chargebackEntity = new ChargebackEntity(
      chargeback.id,
      chargeback.userId,
      chargeback.paymentIntentId,
      chargeback.disputeId,
      chargeback.amount,
      chargeback.currency,
      chargeback.reason,
      chargeback.status,
      chargeback.createdAt,
      chargeback.updatedAt
    );
    
    chargebackEntity.win();
    
    // Save updated chargeback
    await this.chargebackRepository.save(chargebackEntity);
    
    // Record metrics
    this.metricsService.incrementCounter('chargeback.won', 1);
    
    return chargebackEntity;
  }

  async loseChargeback(chargebackId: string): Promise<Chargeback> {
    const chargeback = await this.chargebackRepository.findById(chargebackId);
    if (!chargeback) {
      throw new Error(`Chargeback with ID ${chargebackId} not found`);
    }

    // Lose chargeback
    const chargebackEntity = new ChargebackEntity(
      chargeback.id,
      chargeback.userId,
      chargeback.paymentIntentId,
      chargeback.disputeId,
      chargeback.amount,
      chargeback.currency,
      chargeback.reason,
      chargeback.status,
      chargeback.createdAt,
      chargeback.updatedAt
    );
    
    chargebackEntity.lose();
    
    // Save updated chargeback
    await this.chargebackRepository.save(chargebackEntity);
    
    // Record metrics
    this.metricsService.incrementCounter('chargeback.lost', 1);
    
    return chargebackEntity;
  }

  async getChargebackById(chargebackId: string): Promise<Chargeback | null> {
    return await this.chargebackRepository.findById(chargebackId);
  }

  async getChargebacksByUserId(userId: string): Promise<Chargeback[]> {
    return await this.chargebackRepository.findByUserId(userId);
  }

  async calculateUserChargebackRate(userId: string, days: number = this.defaultDays): Promise<UserChargebackRate> {
    const chargebackRate = await this.chargebackRepository.calculateUserChargebackRate(userId, days);
    
    // Record metrics
    this.metricsService.updateGauge('user.chargeback_rate', chargebackRate.chargebackRate, { user_id: userId });
    this.metricsService.updateGauge('user.is_flagged', chargebackRate.isFlagged ? 1 : 0, { user_id: userId });
    
    return chargebackRate;
  }

  async getHighRiskUsers(threshold: number = this.defaultThreshold, days: number = this.defaultDays): Promise<UserChargebackRate[]> {
    const highRiskUsers = await this.chargebackRepository.findHighRiskUsers(threshold, days);
    
    // Record metrics
    this.metricsService.updateGauge('high_risk_users.count', highRiskUsers.length);
    
    return highRiskUsers;
  }

  async isUserFlagged(userId: string, days: number = this.defaultDays): Promise<boolean> {
    const chargebackRate = await this.calculateUserChargebackRate(userId, days);
    return chargebackRate.isFlagged;
  }
}