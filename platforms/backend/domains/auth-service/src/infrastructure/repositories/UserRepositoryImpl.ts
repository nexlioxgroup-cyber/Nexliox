import { Pool } from "pg";
import { UserRepository } from "../../domain/repositories/UserRepository";
import {
  User,
  UserRole,
  KYCStatus,
  AccountStatus,
  UserTier,
} from "../../domain/models/User";

export class UserRepositoryImpl implements UserRepository {
  constructor(private dbPool: Pool) {}

  async create(
    user: Omit<User, "id" | "createdAt" | "updatedAt" | "deletedAt">,
  ): Promise<User> {
    const query = `
      INSERT INTO users (phone, email, username, password_hash, verified, kyc_status, role, status, tier)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      user.phone,
      user.email,
      user.username,
      user.passwordHash,
      user.verified,
      user.kycStatus,
      user.role,
      user.status,
      user.tier,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToUser(result.rows[0]);
  }

  async findById(id: string): Promise<User | null> {
    const query = "SELECT * FROM users WHERE id = $1 AND deleted_at IS NULL";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToUser(result.rows[0]) : null;
  }

  async findByPhone(phone: string): Promise<User | null> {
    const query = "SELECT * FROM users WHERE phone = $1 AND deleted_at IS NULL";
    const result = await this.dbPool.query(query, [phone]);
    return result.rows.length > 0 ? this.mapRowToUser(result.rows[0]) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = "SELECT * FROM users WHERE email = $1 AND deleted_at IS NULL";
    const result = await this.dbPool.query(query, [email]);
    return result.rows.length > 0 ? this.mapRowToUser(result.rows[0]) : null;
  }

  async findByUsername(username: string): Promise<User | null> {
    const query =
      "SELECT * FROM users WHERE username = $1 AND deleted_at IS NULL";
    const result = await this.dbPool.query(query, [username]);
    return result.rows.length > 0 ? this.mapRowToUser(result.rows[0]) : null;
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.phone !== undefined) {
      fields.push(`phone = $${index++}`);
      values.push(updates.phone);
    }

    if (updates.email !== undefined) {
      fields.push(`email = $${index++}`);
      values.push(updates.email);
    }

    if (updates.username !== undefined) {
      fields.push(`username = $${index++}`);
      values.push(updates.username);
    }

    if (updates.passwordHash !== undefined) {
      fields.push(`password_hash = $${index++}`);
      values.push(updates.passwordHash);
    }

    if (updates.verified !== undefined) {
      fields.push(`verified = $${index++}`);
      values.push(updates.verified);
    }

    if (updates.kycStatus !== undefined) {
      fields.push(`kyc_status = $${index++}`);
      values.push(updates.kycStatus);
    }

    if (updates.role !== undefined) {
      fields.push(`role = $${index++}`);
      values.push(updates.role);
    }

    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }

    if (updates.deletedAt !== undefined) {
      fields.push(`deleted_at = $${index++}`);
      values.push(updates.deletedAt);
    }

    // Always update the updated_at timestamp
    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE users 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToUser(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query =
      "UPDATE users SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async updateKYCStatus(userId: string, status: KYCStatus): Promise<User> {
    return await this.update(userId, { kycStatus: status });
  }

  async updateRole(userId: string, role: UserRole): Promise<User> {
    return await this.update(userId, { role });
  }

  async updateStatus(userId: string, status: AccountStatus): Promise<User> {
    return await this.update(userId, { status });
  }

  async findActive(): Promise<User[]> {
    const query =
      "SELECT * FROM users WHERE status = $1 AND deleted_at IS NULL";
    const result = await this.dbPool.query(query, [AccountStatus.ACTIVE]);
    return result.rows.map((row) => this.mapRowToUser(row));
  }

  async findByName(name: string): Promise<User[]> {
    const query = `
      SELECT * FROM users 
      WHERE (username ILIKE $1 OR phone ILIKE $1) 
      AND deleted_at IS NULL
    `;
    const result = await this.dbPool.query(query, [`%${name}%`]);
    return result.rows.map((row) => this.mapRowToUser(row));
  }

  async anonymizeDeletedProfilesOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE users 
      SET phone = $1, email = $2, username = $3, password_hash = $4, verified = $5
      WHERE status = $6 AND deleted_at < $7
      RETURNING id
    `;
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      "anonymized@example.com",
      "anonymized_user",
      "ANONYMIZED",
      false,
      "deleted",
      cutoffDate,
    ]);
    return result.rows.length;
  }

  private mapRowToUser(row: any): User {
    return {
      id: row.id,
      phone: row.phone,
      email: row.email,
      username: row.username,
      passwordHash: row.password_hash,
      verified: row.verified,
      kycStatus: row.kyc_status as KYCStatus,
      role: row.role as UserRole,
      status: row.status as AccountStatus,
      tier: row.tier as UserTier,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at,
    };
  }
}
