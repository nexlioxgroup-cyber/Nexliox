import { EscrowEntity, Escrow } from '@domain/models/Escrow';
import { EscrowRepository } from '@domain/repositories/EscrowRepository';
import { PaymentIntentEntity } from '@domain/models/PaymentIntent';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';

export class EscrowService {
  private escrowRepository: EscrowRepository;
  private paymentIntentRepository: PaymentIntentRepository;

  constructor(
    escrowRepository: EscrowRepository,
    paymentIntentRepository: PaymentIntentRepository
  ) {
    this.escrowRepository = escrowRepository;
    this.paymentIntentRepository = paymentIntentRepository;
  }

  /**
   * Create a new escrow for a payment intent
   * @param paymentIntentId Payment intent ID
   * @param payerId Payer user ID
   * @param payeeId Payee user ID
   * @param amount Amount to hold in escrow
   * @param currency Currency code
   * @param releaseConditions Conditions that must be met for release
   * @param autoReleaseDays Days after which escrow auto-releases if no dispute
   * @returns Created escrow entity
   */
  async createEscrow(
    paymentIntentId: string,
    payerId: string,
    payeeId: string,
    amount: number,
    currency: string,
    releaseConditions: string[] = [],
    autoReleaseDays: number = 14
  ): Promise<EscrowEntity> {
    // Verify payment intent exists
    const paymentIntent = await this.paymentIntentRepository.findById(paymentIntentId);
    if (!paymentIntent) {
      throw new Error(`Payment intent ${paymentIntentId} not found`);
    }

    // Calculate auto-release date
    const releaseAfter = new Date();
    releaseAfter.setDate(releaseAfter.getDate() + autoReleaseDays);

    const escrow = EscrowEntity.create(
      paymentIntentId,
      payerId,
      payeeId,
      amount,
      currency,
      releaseConditions,
      releaseAfter
    );

    await this.escrowRepository.save(escrow);
    return escrow;
  }

  /**
   * Release escrow funds to payee
   * @param escrowId Escrow ID
   * @returns Updated escrow entity
   */
  async releaseEscrow(escrowId: string): Promise<EscrowEntity> {
    const escrowData = await this.escrowRepository.findById(escrowId);
    if (!escrowData) {
      throw new Error(`Escrow ${escrowId} not found`);
    }

    // Convert to entity
    const escrow = new EscrowEntity(
      escrowData.id,
      escrowData.paymentIntentId,
      escrowData.payerId,
      escrowData.payeeId,
      escrowData.amount,
      escrowData.currency,
      escrowData.status,
      escrowData.releaseConditions,
      escrowData.disputeId,
      escrowData.createdAt,
      escrowData.updatedAt,
      escrowData.releaseAfter
    );

    // Check if escrow can be released
    if (!escrow.isReadyForRelease()) {
      throw new Error('Escrow is not ready for release');
    }

    escrow.release();
    await this.escrowRepository.save(escrow);
    return escrow;
  }

  /**
   * Refund escrow funds to payer
   * @param escrowId Escrow ID
   * @returns Updated escrow entity
   */
  async refundEscrow(escrowId: string): Promise<EscrowEntity> {
    const escrowData = await this.escrowRepository.findById(escrowId);
    if (!escrowData) {
      throw new Error(`Escrow ${escrowId} not found`);
    }

    // Convert to entity
    const escrow = new EscrowEntity(
      escrowData.id,
      escrowData.paymentIntentId,
      escrowData.payerId,
      escrowData.payeeId,
      escrowData.amount,
      escrowData.currency,
      escrowData.status,
      escrowData.releaseConditions,
      escrowData.disputeId,
      escrowData.createdAt,
      escrowData.updatedAt,
      escrowData.releaseAfter
    );

    escrow.refund();
    await this.escrowRepository.save(escrow);
    return escrow;
  }

  /**
   * Mark escrow as disputed
   * @param escrowId Escrow ID
   * @param disputeId Dispute ID
   * @returns Updated escrow entity
   */
  async disputeEscrow(escrowId: string, disputeId: string): Promise<EscrowEntity> {
    const escrowData = await this.escrowRepository.findById(escrowId);
    if (!escrowData) {
      throw new Error(`Escrow ${escrowId} not found`);
    }

    // Convert to entity
    const escrow = new EscrowEntity(
      escrowData.id,
      escrowData.paymentIntentId,
      escrowData.payerId,
      escrowData.payeeId,
      escrowData.amount,
      escrowData.currency,
      escrowData.status,
      escrowData.releaseConditions,
      escrowData.disputeId,
      escrowData.createdAt,
      escrowData.updatedAt,
      escrowData.releaseAfter
    );

    escrow.dispute(disputeId);
    await this.escrowRepository.save(escrow);
    return escrow;
  }

  /**
   * Automatically release escrows that have passed their release date
   * @returns Number of escrows released
   */
  async autoReleaseEscrows(): Promise<number> {
    const pendingEscrows = await this.escrowRepository.findPendingAutoReleases();
    let releasedCount = 0;

    for (const escrowData of pendingEscrows) {
      try {
        // Convert to entity
        const escrow = new EscrowEntity(
          escrowData.id,
          escrowData.paymentIntentId,
          escrowData.payerId,
          escrowData.payeeId,
          escrowData.amount,
          escrowData.currency,
          escrowData.status,
          escrowData.releaseConditions,
          escrowData.disputeId,
          escrowData.createdAt,
          escrowData.updatedAt,
          escrowData.releaseAfter
        );

        // Check if auto-release is allowed
        if (escrow.canAutoRelease()) {
          escrow.release();
          await this.escrowRepository.save(escrow);
          releasedCount++;
        }
      } catch (error) {
        console.error(`Failed to auto-release escrow ${escrowData.id}:`, error);
      }
    }

    return releasedCount;
  }

  /**
   * Get escrow by ID
   * @param escrowId Escrow ID
   * @returns Escrow entity or null if not found
   */
  async getEscrow(escrowId: string): Promise<EscrowEntity | null> {
    const escrowData = await this.escrowRepository.findById(escrowId);
    if (!escrowData) {
      return null;
    }

    return new EscrowEntity(
      escrowData.id,
      escrowData.paymentIntentId,
      escrowData.payerId,
      escrowData.payeeId,
      escrowData.amount,
      escrowData.currency,
      escrowData.status,
      escrowData.releaseConditions,
      escrowData.disputeId,
      escrowData.createdAt,
      escrowData.updatedAt,
      escrowData.releaseAfter
    );
  }

  /**
   * Get escrow by payment intent ID
   * @param paymentIntentId Payment intent ID
   * @returns Escrow entity or null if not found
   */
  async getEscrowByPaymentIntentId(paymentIntentId: string): Promise<EscrowEntity | null> {
    const escrowData = await this.escrowRepository.findByPaymentIntentId(paymentIntentId);
    if (!escrowData) {
      return null;
    }

    return new EscrowEntity(
      escrowData.id,
      escrowData.paymentIntentId,
      escrowData.payerId,
      escrowData.payeeId,
      escrowData.amount,
      escrowData.currency,
      escrowData.status,
      escrowData.releaseConditions,
      escrowData.disputeId,
      escrowData.createdAt,
      escrowData.updatedAt,
      escrowData.releaseAfter
    );
  }
}