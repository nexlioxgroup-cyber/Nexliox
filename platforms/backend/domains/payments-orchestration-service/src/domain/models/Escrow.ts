export interface Escrow {
  id: string;
  paymentIntentId: string;
  payerId: string;
  payeeId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'released' | 'refunded' | 'disputed';
  releaseConditions: string[]; // Conditions that must be met for release
  disputeId?: string;
  createdAt: Date;
  updatedAt: Date;
  releaseAfter?: Date; // Auto-release date if no dispute
}

export class EscrowEntity implements Escrow {
  id: string;
  paymentIntentId: string;
  payerId: string;
  payeeId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'released' | 'refunded' | 'disputed';
  releaseConditions: string[];
  disputeId?: string;
  createdAt: Date;
  updatedAt: Date;
  releaseAfter?: Date;

  constructor(
    id: string,
    paymentIntentId: string,
    payerId: string,
    payeeId: string,
    amount: number,
    currency: string,
    status: 'pending' | 'released' | 'refunded' | 'disputed',
    releaseConditions: string[],
    disputeId: string | undefined,
    createdAt: Date,
    updatedAt: Date,
    releaseAfter: Date | undefined
  ) {
    this.id = id;
    this.paymentIntentId = paymentIntentId;
    this.payerId = payerId;
    this.payeeId = payeeId;
    this.amount = amount;
    this.currency = currency;
    this.status = status;
    this.releaseConditions = releaseConditions;
    this.disputeId = disputeId;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
    this.releaseAfter = releaseAfter;
  }

  static create(
    paymentIntentId: string,
    payerId: string,
    payeeId: string,
    amount: number,
    currency: string,
    releaseConditions: string[] = [],
    releaseAfter?: Date
  ): EscrowEntity {
    const now = new Date();
    return new EscrowEntity(
      this.generateId(),
      paymentIntentId,
      payerId,
      payeeId,
      amount,
      currency,
      'pending',
      releaseConditions,
      undefined,
      now,
      now,
      releaseAfter
    );
  }

  private static generateId(): string {
    return `esc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  release(): void {
    if (this.status !== 'pending') {
      throw new Error('Escrow must be pending to release');
    }
    this.status = 'released';
    this.updatedAt = new Date();
  }

  refund(): void {
    if (this.status !== 'pending') {
      throw new Error('Escrow must be pending to refund');
    }
    this.status = 'refunded';
    this.updatedAt = new Date();
  }

  dispute(disputeId: string): void {
    if (this.status !== 'pending') {
      throw new Error('Escrow must be pending to dispute');
    }
    this.status = 'disputed';
    this.disputeId = disputeId;
    this.updatedAt = new Date();
  }

  isReadyForRelease(): boolean {
    // Check if auto-release date has passed and no dispute
    if (this.releaseAfter && new Date() >= this.releaseAfter && this.status === 'pending') {
      return true;
    }
    
    // Check if all release conditions are met
    // For now, we'll assume conditions are met if there are none
    // In a real implementation, this would check actual conditions
    return this.releaseConditions.length === 0 && this.status === 'pending';
  }

  canAutoRelease(): boolean {
    return !!this.releaseAfter && new Date() >= this.releaseAfter && this.status === 'pending';
  }
}