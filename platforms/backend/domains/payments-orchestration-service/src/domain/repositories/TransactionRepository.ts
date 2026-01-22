import { Transaction } from '../models/Transaction';

export interface TransactionRepository {
  createTransaction(transaction: Transaction): Promise<Transaction>;
  findById(transactionId: string): Promise<Transaction | null>;
  findByUserId(userId: string): Promise<Transaction[]>;
  findByWalletId(walletId: string): Promise<Transaction[]>;
  updateTransaction(transaction: Transaction): Promise<Transaction>;
  deleteTransaction(transactionId: string): Promise<boolean>;
  close(): Promise<void>;
}