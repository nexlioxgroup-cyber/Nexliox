import { Dispute, DisputeEntity } from '@domain/models/Dispute';
import { DisputeRepository } from '@domain/repositories/DisputeRepository';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';
import { LedgerService } from './LedgerService';

export interface DisputeService {
  createDispute(paymentIntentId: string, reason: string, evidence?: string): Promise<Dispute>;
  resolveDispute(disputeId: string, resolution: string): Promise<Dispute>;
  winDispute(disputeId: string): Promise<Dispute>;
  loseDispute(disputeId: string): Promise<Dispute>;
  rejectDispute(disputeId: string): Promise<Dispute>;
  getDisputeById(disputeId: string): Promise<Dispute | null>;
  getDisputesByPaymentIntentId(paymentIntentId: string): Promise<Dispute[]>;
}

export class DisputeServiceImpl implements DisputeService {
  private readonly disputeRepository: DisputeRepository;
  private readonly paymentIntentRepository: PaymentIntentRepository;
  private readonly ledgerService: LedgerService;

  constructor(
    disputeRepository: DisputeRepository,
    paymentIntentRepository: PaymentIntentRepository,
    ledgerService: LedgerService
  ) {
    this.disputeRepository = disputeRepository;
    this.paymentIntentRepository = paymentIntentRepository;
    this.ledgerService = ledgerService;
  }

  async createDispute(paymentIntentId: string, reason: string, evidence?: string): Promise<Dispute> {
    // Verify payment intent exists
    const paymentIntent = await this.paymentIntentRepository.findById(paymentIntentId);
    if (!paymentIntent) {
      throw new Error(`Payment intent with ID ${paymentIntentId} not found`);
    }

    // Create dispute
    const dispute = DisputeEntity.create(paymentIntentId, reason, evidence);
    
    // Save dispute
    await this.disputeRepository.save(dispute);
    
    return dispute;
  }

  async resolveDispute(disputeId: string, resolution: string): Promise<Dispute> {
    const dispute = await this.disputeRepository.findById(disputeId);
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Resolve dispute
    const disputeEntity = new DisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt
    );
    
    disputeEntity.resolve(resolution);
    
    // Save updated dispute
    await this.disputeRepository.save(disputeEntity);
    
    return disputeEntity;
  }

  async winDispute(disputeId: string): Promise<Dispute> {
    const dispute = await this.disputeRepository.findById(disputeId);
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Win dispute
    const disputeEntity = new DisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt
    );
    
    disputeEntity.win();
    
    // Save updated dispute
    await this.disputeRepository.save(disputeEntity);
    
    return disputeEntity;
  }

  async loseDispute(disputeId: string): Promise<Dispute> {
    const dispute = await this.disputeRepository.findById(disputeId);
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Lose dispute
    const disputeEntity = new DisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt
    );
    
    disputeEntity.lose();
    
    // Save updated dispute
    await this.disputeRepository.save(disputeEntity);
    
    return disputeEntity;
  }

  async rejectDispute(disputeId: string): Promise<Dispute> {
    const dispute = await this.disputeRepository.findById(disputeId);
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Reject dispute
    const disputeEntity = new DisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt
    );
    
    disputeEntity.reject();
    
    // Save updated dispute
    await this.disputeRepository.save(disputeEntity);
    
    return disputeEntity;
  }

  async getDisputeById(disputeId: string): Promise<Dispute | null> {
    return await this.disputeRepository.findById(disputeId);
  }

  async getDisputesByPaymentIntentId(paymentIntentId: string): Promise<Dispute[]> {
    return await this.disputeRepository.findByPaymentIntentId(paymentIntentId);
  }
}