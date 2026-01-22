import { LedgerEntry, LedgerEntryEntity } from '@domain/models/LedgerEntry';
import { LedgerEntryRepository } from '@domain/repositories/LedgerEntryRepository';

export interface ImmutableLedgerService {
  /**
   * Creates a new ledger entry with proper hashing and chaining
   * @param userId The user ID for the ledger entry
   * @param type The type of entry (debit or credit)
   * @param amount The amount of the transaction
   * @param balanceAfter The balance after the transaction
   * @param idempotencyToken A unique token to prevent duplicate entries
   * @returns The created ledger entry with proper hashing
   */
  createLedgerEntry(
    userId: string,
    type: 'debit' | 'credit',
    amount: number,
    balanceAfter: number,
    idempotencyToken: string
  ): Promise<LedgerEntry>;

  /**
   * Verifies the integrity of a ledger entry
   * @param entryId The ID of the entry to verify
   * @returns true if the entry is valid, false otherwise
   */
  verifyEntryIntegrity(entryId: string): Promise<boolean>;

  /**
   * Verifies the integrity of an entire ledger chain for a user
   * @param userId The user ID to verify the chain for
   * @returns true if the chain is valid, false otherwise
   */
  verifyLedgerChain(userId: string): Promise<boolean>;

  /**
   * Detects any tampering in the ledger entries
   * @param userId The user ID to check for tampering
   * @returns An array of compromised entry IDs
   */
  detectTampering(userId: string): Promise<string[]>;
}

export class ImmutableLedgerServiceImpl implements ImmutableLedgerService {
  constructor(private readonly ledgerRepository: LedgerEntryRepository) {}

  async createLedgerEntry(
    userId: string,
    type: 'debit' | 'credit',
    amount: number,
    balanceAfter: number,
    idempotencyToken: string
  ): Promise<LedgerEntry> {
    // Check if an entry with this idempotency token already exists
    const existingEntry = await this.ledgerRepository.findByIdempotencyToken(idempotencyToken);
    if (existingEntry) {
      return existingEntry;
    }

    // Get the previous entry for this user to establish the hash chain
    const previousEntry = await this.ledgerRepository.getLastEntryForUser(userId);
    const previousHash = previousEntry ? previousEntry.hash : undefined;

    // Create the new ledger entry with proper hashing
    const ledgerEntry = LedgerEntryEntity.create(
      userId,
      type,
      amount,
      balanceAfter,
      idempotencyToken,
      previousHash
    );

    // Save the entry to the database
    return await this.ledgerRepository.create(ledgerEntry);
  }

  async verifyEntryIntegrity(entryId: string): Promise<boolean> {
    const entry = await this.ledgerRepository.findById(entryId);
    if (!entry) {
      throw new Error(`Ledger entry with ID ${entryId} not found`);
    }

    return await this.ledgerRepository.verifyEntryIntegrity(entry);
  }

  async verifyLedgerChain(userId: string): Promise<boolean> {
    const entries = await this.ledgerRepository.findByUserId(userId);
    
    // Sort entries by creation date
    entries.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    // Verify each entry in the chain
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      
      // Verify the entry's own integrity
      const isIntegrityValid = await this.ledgerRepository.verifyEntryIntegrity(entry);
      if (!isIntegrityValid) {
        return false;
      }

      // For entries after the first, verify the hash chain
      if (i > 0) {
        const previousEntry = entries[i - 1];
        if (entry.previousHash !== previousEntry.hash) {
          return false;
        }
      } else {
        // First entry should have no previous hash or a special value
        if (entry.previousHash !== undefined && entry.previousHash !== null && !entry.previousHash.startsWith('legacy_entry_')) {
          return false;
        }
      }
    }

    return true;
  }

  async detectTampering(userId: string): Promise<string[]> {
    const entries = await this.ledgerRepository.findByUserId(userId);
    
    // Sort entries by creation date
    entries.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());

    const compromisedEntries: string[] = [];

    // Check each entry in the chain
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      
      // Verify the entry's own integrity
      const isIntegrityValid = await this.ledgerRepository.verifyEntryIntegrity(entry);
      if (!isIntegrityValid) {
        compromisedEntries.push(entry.id);
        continue;
      }

      // For entries after the first, verify the hash chain
      if (i > 0) {
        const previousEntry = entries[i - 1];
        if (entry.previousHash !== previousEntry.hash) {
          compromisedEntries.push(entry.id);
        }
      } else {
        // First entry should have no previous hash or a special value
        if (entry.previousHash !== undefined && entry.previousHash !== null && !entry.previousHash.startsWith('legacy_entry_')) {
          compromisedEntries.push(entry.id);
        }
      }
    }

    return compromisedEntries;
  }
}