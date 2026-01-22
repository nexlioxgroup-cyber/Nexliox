export interface Wallet {
  id: string;
  userId: string;
  currency: string;
  balance: number;
  reservedBalance: number; // For pending transactions
  createdAt: Date;
  updatedAt: Date;
}

export class WalletEntity implements Wallet {
  id: string;
  userId: string;
  currency: string;
  balance: number;
  reservedBalance: number;
  createdAt: Date;
  updatedAt: Date;

  constructor(
    id: string,
    userId: string,
    currency: string,
    balance: number,
    reservedBalance: number,
    createdAt: Date,
    updatedAt: Date
  ) {
    this.id = id;
    this.userId = userId;
    this.currency = currency;
    this.balance = balance;
    this.reservedBalance = reservedBalance;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  static create(
    userId: string,
    currency: string,
    initialBalance: number = 0
  ): WalletEntity {
    const now = new Date();
    return new WalletEntity(
      this.generateId(),
      userId,
      currency,
      initialBalance,
      0, // Initial reserved balance
      now,
      now
    );
  }

  private static generateId(): string {
    return `wallet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  addFunds(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    this.balance += amount;
    this.updatedAt = new Date();
  }

  removeFunds(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (this.balance - this.reservedBalance < amount) {
      throw new Error('Insufficient available funds');
    }
    this.balance -= amount;
    this.updatedAt = new Date();
  }

  reserveFunds(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (this.balance - this.reservedBalance < amount) {
      throw new Error('Insufficient available funds to reserve');
    }
    this.reservedBalance += amount;
    this.updatedAt = new Date();
  }

  releaseReservedFunds(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (this.reservedBalance < amount) {
      throw new Error('Insufficient reserved funds to release');
    }
    this.reservedBalance -= amount;
    this.updatedAt = new Date();
  }

  confirmReservedFunds(amount: number): void {
    if (amount <= 0) {
      throw new Error('Amount must be positive');
    }
    if (this.reservedBalance < amount) {
      throw new Error('Insufficient reserved funds to confirm');
    }
    this.reservedBalance -= amount;
    this.balance -= amount;
    this.updatedAt = new Date();
  }

  getAvailableBalance(): number {
    return this.balance - this.reservedBalance;
  }
}