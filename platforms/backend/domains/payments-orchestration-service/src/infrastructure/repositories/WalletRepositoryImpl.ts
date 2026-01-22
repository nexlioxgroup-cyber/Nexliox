import { WalletRepository } from '@domain/repositories/WalletRepository';
import { Wallet } from '@domain/models/Wallet';

export class WalletRepositoryImpl implements WalletRepository {
  private wallets: Map<string, Wallet> = new Map();

  async createWallet(userId: string, currency: string): Promise<Wallet> {
    const walletId = `wallet_${userId}_${currency}`;
    const now = new Date();
    const wallet: Wallet = {
      id: walletId,
      userId,
      currency,
      balance: 0,
      reservedBalance: 0,
      createdAt: now,
      updatedAt: now,
    };
    this.wallets.set(walletId, wallet);
    return wallet;
  }

  async getWallet(userId: string, currency: string): Promise<Wallet | null> {
    const walletId = `wallet_${userId}_${currency}`;
    return this.wallets.get(walletId) || null;
  }

  async getWalletById(walletId: string): Promise<Wallet | null> {
    return this.wallets.get(walletId) || null;
  }

  async updateWalletBalance(walletId: string, newBalance: number, reservedBalance: number): Promise<Wallet> {
    const wallet = this.wallets.get(walletId);
    if (!wallet) {
      throw new Error(`Wallet with ID ${walletId} not found`);
    }
    
    const updatedWallet: Wallet = {
      ...wallet,
      balance: newBalance,
      reservedBalance,
      updatedAt: new Date(),
    };
    
    this.wallets.set(walletId, updatedWallet);
    return updatedWallet;
  }

  async getUserWallets(userId: string): Promise<Wallet[]> {
    const userWallets: Wallet[] = [];
    for (const wallet of this.wallets.values()) {
      if (wallet.userId === userId) {
        userWallets.push(wallet);
      }
    }
    return userWallets;
  }

  async close(): Promise<void> {
    // For in-memory implementation, there's nothing to close
    // In a real implementation with a database connection, we would close the connection
  }
}