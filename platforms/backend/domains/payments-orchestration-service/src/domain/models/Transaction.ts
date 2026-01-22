export interface Transaction {
  id: string;
  userId: string;
  walletId: string;
  type: 'credit' | 'debit' | 'transfer' | 'payout' | 'reward' | 'penalty' | 'exchange';
  amount: number;
  currency: string;
  description: string;
  referenceId?: string; // External reference ID
  status: 'pending' | 'completed' | 'failed' | 'reversed';
  createdAt: Date;
  updatedAt: Date;
}

export class TransactionEntity implements Transaction {
  id: string;
  userId: string;
  walletId: string;
  type: 'credit' | 'debit' | 'transfer' | 'payout' | 'reward' | 'penalty' | 'exchange';
  amount: number;
  currency: string;
  description: string;
  referenceId?: string;
  status: 'pending' | 'completed' | 'failed' | 'reversed';
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    userId: string,
    walletId: string,
    type: 'credit' | 'debit' | 'transfer' | 'payout' | 'reward' | 'penalty' | 'exchange',
    amount: number,
    currency: string,
    description: string,
    referenceId: string | undefined,
    status: 'pending' | 'completed' | 'failed' | 'reversed',
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.walletId = walletId;
    this.type = type;
    this.amount = amount;
    this.currency = currency;
    this.description = description;
    this.referenceId = referenceId;
    this.status = status;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    userId: string,
    walletId: string,
    type: 'credit' | 'debit' | 'transfer' | 'payout' | 'reward' | 'penalty' | 'exchange',
    amount: number,
    currency: string,
    description: string,
    referenceId?: string
  ): TransactionEntity {
    const now = new Date();
    return new TransactionEntity(
      this.generateId(),
      userId,
      walletId,
      type,
      amount,
      currency,
      description,
      referenceId,
      'completed', // Default status is completed
      now,
      now
    );
  }

  private static generateId(): string {
    return `txn_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  updateStatus(status: 'pending' | 'completed' | 'failed' | 'reversed'): void {
    this.status = status;
    this.updatedAt = new Date();
  }

  isPending(): boolean {
    return this.status === 'pending';
  }

  isCompleted(): boolean {
    return this.status === 'completed';
  }

  isFailed(): boolean {
    return this.status === 'failed';
  }
}