import { LedgerEntryEntity, LedgerEntry } from '@domain/models/LedgerEntry';
import { LedgerEntryRepository } from '@domain/repositories/LedgerEntryRepository';

export interface CreateLedgerEntryRequest {
  userId: string;
  type: 'debit' | 'credit';
  amount: number;
  idempotencyToken: string;
}

export class LedgerService {
  private ledgerEntryRepository: LedgerEntryRepository;

  constructor(ledgerEntryRepository: LedgerEntryRepository) {
    this.ledgerEntryRepository = ledgerEntryRepository;
  }

  async createLedgerEntry(request: CreateLedgerEntryRequest): Promise<LedgerEntryEntity> {
    // Check if entry already exists with this idempotency token
    // Note: This should be done in a transaction in a real implementation
    const existingEntry = await this.ledgerEntryRepository.findByIdempotencyToken(request.idempotencyToken);
    if (existingEntry) {
      return new LedgerEntryEntity(
        existingEntry.id,
        existingEntry.userId,
        existingEntry.type,
        existingEntry.amount,
        existingEntry.balanceAfter,
        existingEntry.idempotencyToken,
        existingEntry.createdAt,
        existingEntry.hash,
        existingEntry.previousHash
      );
    }

    // Calculate new balance
    const currentBalance = await this.getUserBalance(request.userId);
    const newBalance = request.type === 'credit' 
      ? currentBalance + request.amount 
      : currentBalance - request.amount;

    // Create ledger entry
    const ledgerEntry = LedgerEntryEntity.create(
      request.userId,
      request.type,
      request.amount,
      newBalance,
      request.idempotencyToken
    );

    // Save the entry
    await this.ledgerEntryRepository.create(ledgerEntry);

    return ledgerEntry;
  }

  async getUserBalance(userId: string): Promise<number> {
    return await this.ledgerEntryRepository.getBalance(userId);
  }

  async getUserLedgerEntries(userId: string): Promise<LedgerEntryEntity[]> {
    const entries = await this.ledgerEntryRepository.findByUserId(userId);
    return entries.map(entry => new LedgerEntryEntity(
      entry.id,
      entry.userId,
      entry.type,
      entry.amount,
      entry.balanceAfter,
      entry.idempotencyToken,
      entry.createdAt,
      entry.hash,
      entry.previousHash
    ));
  }

  async getLedgerEntryById(id: string): Promise<LedgerEntryEntity | null> {
    const entry = await this.ledgerEntryRepository.findById(id);
    if (!entry) {
      return null;
    }
    return new LedgerEntryEntity(
      entry.id,
      entry.userId,
      entry.type,
      entry.amount,
      entry.balanceAfter,
      entry.idempotencyToken,
      entry.createdAt,
      entry.hash,
      entry.previousHash
    );
  }
}