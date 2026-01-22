import { Pool } from 'pg';
import { LedgerEntry } from '@domain/models/LedgerEntry';
import { LedgerEntryRepository } from '@domain/repositories/LedgerEntryRepository';
import { getConfig } from '@bootstrap/config';

export class LedgerEntryRepositoryImpl implements LedgerEntryRepository {
  private pool: Pool;

  constructor() {
    const config = getConfig();
    this.pool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      database: config.postgresDatabase,
      user: config.postgresUser,
      password: config.postgresPassword,
    });
  }

  async create(ledgerEntry: LedgerEntry): Promise<LedgerEntry> {
    const query = `
      INSERT INTO ledger_entries (
        id, user_id, type, amount, balance_after, idempotency_token, created_at, hash, previous_hash
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [
      ledgerEntry.id,
      ledgerEntry.userId,
      ledgerEntry.type,
      ledgerEntry.amount,
      ledgerEntry.balanceAfter,
      ledgerEntry.idempotencyToken,
      ledgerEntry.createdAt,
      ledgerEntry.hash,
      ledgerEntry.previousHash || null,
    ];
    
    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<LedgerEntry | null> {
    const query = 'SELECT * FROM ledger_entries WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<LedgerEntry[]> {
    const query = 'SELECT * FROM ledger_entries WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByIdempotencyToken(token: string): Promise<LedgerEntry | null> {
    const query = 'SELECT * FROM ledger_entries WHERE idempotency_token = $1';
    const values = [token];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async getBalance(userId: string): Promise<number> {
    const query = `
      SELECT balance_after 
      FROM ledger_entries 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    const values = [userId];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return 0;
    }
    
    return result.rows[0].balance_after;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM ledger_entries WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }

  /**
   * Gets the most recent ledger entry for a user to use as the previous entry in a hash chain
   * @param userId The user ID to find the last entry for
   * @returns The most recent ledger entry or null if none exists
   */
  async getLastEntryForUser(userId: string): Promise<LedgerEntry | null> {
    const query = `
      SELECT * FROM ledger_entries 
      WHERE user_id = $1 
      ORDER BY created_at DESC 
      LIMIT 1
    `;
    const values = [userId];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  /**
   * Verifies the integrity of a ledger entry by recomputing its hash
   * @param entry The ledger entry to verify
   * @returns true if the hash matches the content, false otherwise
   */
  async verifyEntryIntegrity(entry: LedgerEntry): Promise<boolean> {
    // Import the LedgerEntryEntity to access the computeHash method
    const { LedgerEntryEntity } = require('@domain/models/LedgerEntry');
    
    // Recompute the actual cryptographic hash and compare with stored hash
    const computedHash = LedgerEntryEntity.computeHash(entry);
    return entry.hash === computedHash;
  }
}