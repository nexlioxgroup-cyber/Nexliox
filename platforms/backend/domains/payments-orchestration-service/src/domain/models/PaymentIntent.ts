export interface PaymentIntent {
  id: string;
  methodToken: string;
  payerId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'authorized' | 'captured' | 'failed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export class PaymentIntentEntity implements PaymentIntent {
  id: string;
  methodToken: string;
  payerId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'authorized' | 'captured' | 'failed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    methodToken: string,
    payerId: string,
    amount: number,
    currency: string,
    status: 'pending' | 'authorized' | 'captured' | 'failed' | 'cancelled',
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.methodToken = methodToken;
    this.payerId = payerId;
    this.amount = amount;
    this.currency = currency;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    methodToken: string,
    payerId: string,
    amount: number,
    currency: string
  ): PaymentIntentEntity {
    const now = new Date();
    return new PaymentIntentEntity(
      this.generateId(),
      methodToken,
      payerId,
      amount,
      currency,
      'pending',
      now,
      now
    );
  }

  private static generateId(): string {
    return `pi_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  authorize(): void {
    if (this.status !== 'pending') {
      throw new Error('Payment intent must be in pending status to authorize');
    }
    this.status = 'authorized';
    this.updatedAt = new Date();
  }

  capture(): void {
    if (this.status !== 'authorized') {
      throw new Error('Payment intent must be authorized to capture');
    }
    this.status = 'captured';
    this.updatedAt = new Date();
  }

  fail(): void {
    this.status = 'failed';
    this.updatedAt = new Date();
  }

  cancel(): void {
    if (this.status !== 'pending' && this.status !== 'authorized') {
      throw new Error('Payment intent must be pending or authorized to cancel');
    }
    this.status = 'cancelled';
    this.updatedAt = new Date();
  }
}