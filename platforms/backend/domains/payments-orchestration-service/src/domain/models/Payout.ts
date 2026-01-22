export interface Payout {
  id: string;
  userId: string;
  payoutRef: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  scheduledAt: Date;
  completedAt?: Date;
  amount: number;
  currency: string;
  riskLevel: 'low' | 'high';
  createdAt: Date;
  updatedAt: Date;
}

export class PayoutEntity implements Payout {
  id: string;
  userId: string;
  payoutRef: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  scheduledAt: Date;
  completedAt?: Date;
  amount: number;
  currency: string;
  riskLevel: 'low' | 'high';
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    userId: string,
    payoutRef: string,
    status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled',
    scheduledAt: Date,
    completedAt: Date | undefined,
    amount: number,
    currency: string,
    riskLevel: 'low' | 'high',
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.payoutRef = payoutRef;
    this.status = status;
    this.scheduledAt = scheduledAt;
    this.completedAt = completedAt;
    this.amount = amount;
    this.currency = currency;
    this.riskLevel = riskLevel;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    userId: string,
    payoutRef: string,
    amount: number,
    currency: string,
    scheduledAt: Date,
    riskLevel: 'low' | 'high' = 'low'
  ): PayoutEntity {
    const now = new Date();
    return new PayoutEntity(
      this.generateId(),
      userId,
      payoutRef,
      'pending',
      scheduledAt,
      undefined,
      amount,
      currency,
      riskLevel,
      now,
      now
    );
  }

  private static generateId(): string {
    return `po_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  calculatePayoutDate(): Date {
    const payoutDate = new Date(this.scheduledAt);
    
    // Add delay based on risk level
    // Low risk: 7 days
    // High risk: 14 days
    const delayDays = this.riskLevel === 'high' ? 14 : 7;
    payoutDate.setDate(payoutDate.getDate() + delayDays);
    
    return payoutDate;
  }

  getRiskLevel(): 'low' | 'high' {
    return this.riskLevel;
  }

  process(): void {
    if (this.status !== 'pending') {
      throw new Error('Payout must be pending to process');
    }
    
    // Check if payout delay has passed
    const currentDate = new Date();
    const payoutDate = this.calculatePayoutDate();
    
    if (currentDate < payoutDate) {
      throw new Error(`Payout cannot be processed until ${payoutDate.toISOString()}`);
    }
    
    this.status = 'processing';
    this.updatedAt = new Date();
  }

  complete(): void {
    if (this.status !== 'processing') {
      throw new Error('Payout must be processing to complete');
    }
    this.status = 'completed';
    this.completedAt = new Date();
    this.updatedAt = new Date();
  }

  fail(): void {
    this.status = 'failed';
    this.updatedAt = new Date();
  }

  cancel(): void {
    if (this.status !== 'pending') {
      throw new Error('Payout must be pending to cancel');
    }
    this.status = 'cancelled';
    this.updatedAt = new Date();
  }
}