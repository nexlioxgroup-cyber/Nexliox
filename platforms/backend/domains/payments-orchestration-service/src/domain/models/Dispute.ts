export interface Dispute {
  id: string;
  paymentIntentId: string;
  status: 'pending' | 'won' | 'lost' | 'resolved' | 'rejected';
  reason: string;
  resolution?: string;
  evidence?: string;
  createdAt: Date;
  updatedAt: Date;
}

export class DisputeEntity implements Dispute {
  id: string;
  paymentIntentId: string;
  status: 'pending' | 'won' | 'lost' | 'resolved' | 'rejected';
  reason: string;
  resolution?: string;
  evidence?: string;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    paymentIntentId: string,
    status: 'pending' | 'won' | 'lost' | 'resolved' | 'rejected',
    reason: string,
    resolution: string | undefined,
    evidence: string | undefined,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.paymentIntentId = paymentIntentId;
    this.status = status;
    this.reason = reason;
    this.resolution = resolution;
    this.evidence = evidence;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    paymentIntentId: string,
    reason: string,
    evidence?: string
  ): DisputeEntity {
    const now = new Date();
    return new DisputeEntity(
      this.generateId(),
      paymentIntentId,
      'pending',
      reason,
      undefined,
      evidence,
      now,
      now
    );
  }

  protected static generateId(): string {
    return `dp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  resolve(resolution: string): void {
    if (this.status !== 'pending') {
      throw new Error('Dispute must be pending to resolve');
    }
    this.status = 'resolved';
    this.resolution = resolution;
    this.updatedAt = new Date();
  }

  win(): void {
    if (this.status !== 'pending') {
      throw new Error('Dispute must be pending to win');
    }
    this.status = 'won';
    this.updatedAt = new Date();
  }

  lose(): void {
    if (this.status !== 'pending') {
      throw new Error('Dispute must be pending to lose');
    }
    this.status = 'lost';
    this.updatedAt = new Date();
  }

  reject(): void {
    if (this.status !== 'pending') {
      throw new Error('Dispute must be pending to reject');
    }
    this.status = 'rejected';
    this.updatedAt = new Date();
  }
}