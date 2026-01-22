/**
 * Represents a ledger entry for financial transactions.
 * 
 * Time Partitioning Strategy:
 * - Ledger entries are partitioned by year to improve query performance
 * - Partitions are created for each calendar year (2020, 2021, etc.)
 * - A future partition handles entries beyond the current year range
 * - Queries by date range will automatically use the appropriate partition
 * 
 * Immutability Pattern:
 * - Each ledger entry includes a cryptographic hash of its content
 * - The hash is computed from all fields except the hash itself
 * - This ensures tamper detection - any modification will change the hash
 * - Entries form a hash chain where each entry references the previous one
 */
export interface LedgerEntry {
  id: string;
  userId: string;
  type: 'debit' | 'credit';
  amount: number;
  balanceAfter: number;
  idempotencyToken: string;
  createdAt: Date;
  hash: string;
  previousHash?: string;
}

export class LedgerEntryEntity implements LedgerEntry {
  id: string;
  userId: string;
  type: 'debit' | 'credit';
  amount: number;
  balanceAfter: number;
  idempotencyToken: string;
  createdAt: Date;
  hash: string;
  previousHash?: string;

  constructor(
    id: string,
    userId: string,
    type: 'debit' | 'credit',
    amount: number,
    balanceAfter: number,
    idempotencyToken: string,
    createdAt: Date,
    hash: string,
    previousHash?: string
  ) {
    this.id = id;
    this.userId = userId;
    this.type = type;
    this.amount = amount;
    this.balanceAfter = balanceAfter;
    this.idempotencyToken = idempotencyToken;
    this.createdAt = createdAt;
    this.hash = hash;
    this.previousHash = previousHash;
  }

  static create(
    userId: string,
    type: 'debit' | 'credit',
    amount: number,
    balanceAfter: number,
    idempotencyToken: string,
    previousHash?: string
  ): LedgerEntryEntity {
    const createdAt = new Date();
    const entry = new LedgerEntryEntity(
      this.generateId(),
      userId,
      type,
      amount,
      balanceAfter,
      idempotencyToken,
      createdAt,
      '', // Hash will be computed separately
      previousHash
    );
    
    // Compute hash for the entry
    entry.hash = LedgerEntryEntity.computeHash(entry);
    return entry;
  }

  private static generateId(): string {
    return `le_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  isDebit(): boolean {
    return this.type === 'debit';
  }

  isCredit(): boolean {
    return this.type === 'credit';
  }

  /**
   * Computes a cryptographic hash of the ledger entry
   * @param entry The ledger entry to hash
   * @returns SHA-256 hash of the entry's content
   */
  static computeHash(entry: LedgerEntry): string {
    // Create a string representation of all fields except the hash itself
    const content = `${entry.id}|${entry.userId}|${entry.type}|${entry.amount}|${entry.balanceAfter}|${entry.idempotencyToken}|${entry.createdAt.toISOString()}|${entry.previousHash || ''}`;
    
    // Use proper cryptographic hash function (SHA-256)
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(content).digest('hex');
  }

  /**
   * Verifies the integrity of the ledger entry
   * @returns true if the hash matches the content, false otherwise
   */
  verifyIntegrity(): boolean {
    return this.hash === LedgerEntryEntity.computeHash(this);
  }
}