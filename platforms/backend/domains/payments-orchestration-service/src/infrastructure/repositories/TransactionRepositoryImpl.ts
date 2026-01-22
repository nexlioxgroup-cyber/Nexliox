import { TransactionRepository } from '@domain/repositories/TransactionRepository';
import { Transaction } from '@domain/models/Transaction';

export class TransactionRepositoryImpl implements TransactionRepository {
  private transactions: Map<string, Transaction> = new Map();

  async createTransaction(transaction: Transaction): Promise<Transaction> {
    this.transactions.set(transaction.id, transaction);
    return transaction;
  }

  async findById(transactionId: string): Promise<Transaction | null> {
    return this.transactions.get(transactionId) || null;
  }

  async findByUserId(userId: string): Promise<Transaction[]> {
    const userTransactions: Transaction[] = [];
    for (const transaction of this.transactions.values()) {
      if (transaction.userId === userId) {
        userTransactions.push(transaction);
      }
    }
    return userTransactions;
  }

  async findByWalletId(walletId: string): Promise<Transaction[]> {
    const walletTransactions: Transaction[] = [];
    for (const transaction of this.transactions.values()) {
      if (transaction.walletId === walletId) {
        walletTransactions.push(transaction);
      }
    }
    return walletTransactions;
  }

  async updateTransaction(transaction: Transaction): Promise<Transaction> {
    this.transactions.set(transaction.id, transaction);
    return transaction;
  }

  async deleteTransaction(transactionId: string): Promise<boolean> {
    return this.transactions.delete(transactionId);
  }

  async close(): Promise<void> {
    // For in-memory implementation, there's nothing to close
    // In a real implementation with a database connection, we would close the connection
  }
}