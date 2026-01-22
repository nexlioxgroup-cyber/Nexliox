import { Pool, QueryResult } from 'pg';
import { Account } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class AccountRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createAccount(accountData: Omit<Account, 'id' | 'createdAt' | 'updatedAt'>): Promise<Account> {
    const { phone, email, passwordHash, isVerified, kycStatus, accountTtl } = accountData;
    
    const query = `
      INSERT INTO accounts (phone, email, password_hash, is_verified, kyc_status, account_ttl, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING id, phone, email, password_hash, is_verified, kyc_status, account_ttl, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        phone, email, passwordHash, isVerified, kycStatus, accountTtl
      ]);
      
      const account = result.rows[0];
      return {
        id: account.id,
        phone: account.phone,
        email: account.email,
        passwordHash: account.password_hash,
        isVerified: account.is_verified,
        kycStatus: account.kyc_status,
        accountTtl: account.account_ttl,
        createdAt: account.created_at,
        updatedAt: account.updated_at,
      };
    } catch (error) {
      logger.error('Error creating account', { error, email });
      throw error;
    }
  }

  async findAccountById(id: string): Promise<Account | null> {
    const query = `
      SELECT id, phone, email, password_hash, is_verified, kyc_status, account_ttl, created_at, updated_at
      FROM accounts
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const account = result.rows[0];
      return {
        id: account.id,
        phone: account.phone,
        email: account.email,
        passwordHash: account.password_hash,
        isVerified: account.is_verified,
        kycStatus: account.kyc_status,
        accountTtl: account.account_ttl,
        createdAt: account.created_at,
        updatedAt: account.updated_at,
      };
    } catch (error) {
      logger.error('Error finding account by ID', { error, id });
      throw error;
    }
  }

  async findAccountByEmail(email: string): Promise<Account | null> {
    const query = `
      SELECT id, phone, email, password_hash, is_verified, kyc_status, account_ttl, created_at, updated_at
      FROM accounts
      WHERE email = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [email]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const account = result.rows[0];
      return {
        id: account.id,
        phone: account.phone,
        email: account.email,
        passwordHash: account.password_hash,
        isVerified: account.is_verified,
        kycStatus: account.kyc_status,
        accountTtl: account.account_ttl,
        createdAt: account.created_at,
        updatedAt: account.updated_at,
      };
    } catch (error) {
      logger.error('Error finding account by email', { error, email });
      throw error;
    }
  }

  async findAccountByPhone(phone: string): Promise<Account | null> {
    const query = `
      SELECT id, phone, email, password_hash, is_verified, kyc_status, account_ttl, created_at, updated_at
      FROM accounts
      WHERE phone = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [phone]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const account = result.rows[0];
      return {
        id: account.id,
        phone: account.phone,
        email: account.email,
        passwordHash: account.password_hash,
        isVerified: account.is_verified,
        kycStatus: account.kyc_status,
        accountTtl: account.account_ttl,
        createdAt: account.created_at,
        updatedAt: account.updated_at,
      };
    } catch (error) {
      logger.error('Error finding account by phone', { error, phone });
      throw error;
    }
  }

  async updateAccount(id: string, updateData: Partial<Account>): Promise<Account | null> {
    const { passwordHash, isVerified, kycStatus, accountTtl } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 2; // $1 is for the ID
    
    if (passwordHash !== undefined) {
      fields.push(`password_hash = $${paramIndex}`);
      values.push(passwordHash);
      paramIndex++;
    }
    
    if (isVerified !== undefined) {
      fields.push(`is_verified = $${paramIndex}`);
      values.push(isVerified);
      paramIndex++;
    }
    
    if (kycStatus !== undefined) {
      fields.push(`kyc_status = $${paramIndex}`);
      values.push(kycStatus);
      paramIndex++;
    }
    
    if (accountTtl !== undefined) {
      fields.push(`account_ttl = $${paramIndex}`);
      values.push(accountTtl);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findAccountById(id);
    }
    
    const query = `
      UPDATE accounts
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, phone, email, password_hash, is_verified, kyc_status, account_ttl, created_at, updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const account = result.rows[0];
      return {
        id: account.id,
        phone: account.phone,
        email: account.email,
        passwordHash: account.password_hash,
        isVerified: account.is_verified,
        kycStatus: account.kyc_status,
        accountTtl: account.account_ttl,
        createdAt: account.created_at,
        updatedAt: account.updated_at,
      };
    } catch (error) {
      logger.error('Error updating account', { error, id });
      throw error;
    }
  }

  async deleteAccount(id: string): Promise<boolean> {
    const query = `
      DELETE FROM accounts
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting account', { error, id });
      throw error;
    }
  }
}