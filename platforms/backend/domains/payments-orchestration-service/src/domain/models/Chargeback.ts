export interface Chargeback {
  id: string;
  userId: string;
  paymentIntentId: string;
  disputeId: string;
  amount: number;
  currency: string;
  reason: string;
  status: 'pending' | 'won' | 'lost' | 'resolved';
  createdAt: Date;
  updatedAt: Date;
}

export interface UserChargebackRate {
  userId: string;
  totalTransactions: number;
  totalChargebacks: number;
  chargebackRate: number;
  lastCalculatedAt: Date;
  isFlagged: boolean;
}

export class ChargebackEntity implements Chargeback {
  id: string;
  userId: string;
  paymentIntentId: string;
  disputeId: string;
  amount: number;
  currency: string;
  reason: string;
  status: 'pending' | 'won' | 'lost' | 'resolved';
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    userId: string,
    paymentIntentId: string,
    disputeId: string,
    amount: number,
    currency: string,
    reason: string,
    status: 'pending' | 'won' | 'lost' | 'resolved',
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.paymentIntentId = paymentIntentId;
    this.disputeId = disputeId;
    this.amount = amount;
    this.currency = currency;
    this.reason = reason;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    userId: string,
    paymentIntentId: string,
    disputeId: string,
    amount: number,
    currency: string,
    reason: string
  ): ChargebackEntity {
    const now = new Date();
    return new ChargebackEntity(
      this.generateId(),
      userId,
      paymentIntentId,
      disputeId,
      amount,
      currency,
      reason,
      'pending',
      now,
      now
    );
  }

  private static generateId(): string {
    return `cb_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  resolve(): void {
    if (this.status !== 'pending') {
      throw new Error('Chargeback must be pending to resolve');
    }
    this.status = 'resolved';
    this.updatedAt = new Date();
  }

  win(): void {
    if (this.status !== 'pending') {
      throw new Error('Chargeback must be pending to win');
    }
    this.status = 'won';
    this.updatedAt = new Date();
  }

  lose(): void {
    if (this.status !== 'pending') {
      throw new Error('Chargeback must be pending to lose');
    }
    this.status = 'lost';
    this.updatedAt = new Date();
  }
}