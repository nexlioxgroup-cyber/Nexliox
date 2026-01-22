import { LedgerEntry } from '../models/LedgerEntry';

export interface LedgerEntryRepository {
  create(entry: LedgerEntry): Promise<LedgerEntry>;
  findById(id: string): Promise<LedgerEntry | null>;
  findByUserId(userId: string): Promise<LedgerEntry[]>;
  findByIdempotencyToken(token: string): Promise<LedgerEntry | null>;
  getBalance(userId: string): Promise<number>;
  deleteById(id: string): Promise<void>;
  
  /**
   * Gets the most recent ledger entry for a user to use as the previous entry in a hash chain
   * @param userId The user ID to find the last entry for
   * @returns The most recent ledger entry or null if none exists
   */
  getLastEntryForUser(userId: string): Promise<LedgerEntry | null>;
  
  /**
   * Verifies the integrity of a ledger entry by recomputing its hash
   * @param entry The ledger entry to verify
   * @returns true if the hash matches the content, false otherwise
   */
  verifyEntryIntegrity(entry: LedgerEntry): Promise<boolean>;
}