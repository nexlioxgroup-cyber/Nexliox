import { Wallet } from '../models/Wallet';

export interface WalletRepository {
  createWallet(userId: string, currency: string): Promise<Wallet>;
  getWallet(userId: string, currency: string): Promise<Wallet | null>;
  getWalletById(walletId: string): Promise<Wallet | null>;
  updateWalletBalance(walletId: string, newBalance: number, reservedBalance: number): Promise<Wallet>;
  getUserWallets(userId: string): Promise<Wallet[]>;
  close(): Promise<void>;
}