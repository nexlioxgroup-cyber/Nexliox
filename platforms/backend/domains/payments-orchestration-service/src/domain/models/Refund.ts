export interface Refund {
  id: string;
  paymentIntentId: string;
  amount: number;
  status: 'pending' | 'processed' | 'failed';
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class RefundEntity implements Refund {
  id: string;
  paymentIntentId: string;
  amount: number;
  status: 'pending' | 'processed' | 'failed';
  reason?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    paymentIntentId: string,
    amount: number,
    status: 'pending' | 'processed' | 'failed',
    reason: string | undefined,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.paymentIntentId = paymentIntentId;
    this.amount = amount;
    this.status = status;
    this.reason = reason;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    paymentIntentId: string,
    amount: number,
    reason?: string
  ): RefundEntity {
    const now = new Date();
    return new RefundEntity(
      this.generateId(),
      paymentIntentId,
      amount,
      'pending',
      reason,
      now,
      now
    );
  }

  private static generateId(): string {
    return `rf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  process(): void {
    if (this.status !== 'pending') {
      throw new Error('Refund must be pending to process');
    }
    this.status = 'processed';
    this.updatedAt = new Date();
  }

  fail(): void {
    if (this.status !== 'pending') {
      throw new Error('Refund must be pending to fail');
    }
    this.status = 'failed';
    this.updatedAt = new Date();
  }
}