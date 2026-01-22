import { Pool } from "pg";
import { RefreshTokenRepository } from "../../domain/repositories/RefreshTokenRepository";
import { RefreshToken } from "../../domain/models/RefreshToken";

export class RefreshTokenRepositoryImpl implements RefreshTokenRepository {
  constructor(private dbPool: Pool) {}

  async create(
    token: Omit<RefreshToken, "id" | "createdAt">,
  ): Promise<RefreshToken> {
    const query = `
      INSERT INTO refresh_tokens (user_id, token_hash, rotated_from, revoked_at, key_version, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      token.userId,
      token.tokenHash,
      token.rotatedFrom,
      token.revokedAt,
      token.keyVersion || "v1",
      token.expiresAt,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToRefreshToken(result.rows[0]);
  }

  async findById(id: string): Promise<RefreshToken | null> {
    const query = "SELECT * FROM refresh_tokens WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToRefreshToken(result.rows[0])
      : null;
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshToken | null> {
    const query = "SELECT * FROM refresh_tokens WHERE token_hash = $1";
    const result = await this.dbPool.query(query, [tokenHash]);
    return result.rows.length > 0
      ? this.mapRowToRefreshToken(result.rows[0])
      : null;
  }

  async findByUserId(userId: string): Promise<RefreshToken[]> {
    const query =
      "SELECT * FROM refresh_tokens WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToRefreshToken(row));
  }

  async update(
    id: string,
    updates: Partial<RefreshToken>,
  ): Promise<RefreshToken> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.userId !== undefined) {
      fields.push(`user_id = $${index++}`);
      values.push(updates.userId);
    }

    if (updates.tokenHash !== undefined) {
      fields.push(`token_hash = $${index++}`);
      values.push(updates.tokenHash);
    }

    if (updates.rotatedFrom !== undefined) {
      fields.push(`rotated_from = $${index++}`);
      values.push(updates.rotatedFrom);
    }

    if (updates.revokedAt !== undefined) {
      fields.push(`revoked_at = $${index++}`);
      values.push(updates.revokedAt);
    }

    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(updates.expiresAt);
    }

    if (updates.keyVersion !== undefined) {
      fields.push(`key_version = $${index++}`);
      values.push(updates.keyVersion);
    }

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE refresh_tokens 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    if (result.rows.length === 0) {
      throw new Error(`Refresh token with id ${id} not found`);
    }
    return this.mapRowToRefreshToken(result.rows[0]);
  }

  async revoke(id: string): Promise<RefreshToken> {
    const query =
      "UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *";
    const result = await this.dbPool.query(query, [id]);
    if (result.rows.length === 0) {
      throw new Error(`Refresh token with id ${id} not found`);
    }
    return this.mapRowToRefreshToken(result.rows[0]);
  }

  async revokeByUserId(userId: string): Promise<void> {
    const query =
      "UPDATE refresh_tokens SET revoked_at = CURRENT_TIMESTAMP WHERE user_id = $1";
    await this.dbPool.query(query, [userId]);
  }

  async delete(id: string): Promise<void> {
    const query = "DELETE FROM refresh_tokens WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteByUserId(userId: string): Promise<number> {
    const query = "DELETE FROM refresh_tokens WHERE user_id = $1 RETURNING id";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length;
  }

  async deleteExpired(): Promise<number> {
    const query =
      "DELETE FROM refresh_tokens WHERE expires_at < CURRENT_TIMESTAMP RETURNING id";
    const result = await this.dbPool.query(query);
    return result.rows.length;
  }

  async findActive(): Promise<RefreshToken[]> {
    const query =
      "SELECT * FROM refresh_tokens WHERE expires_at > CURRENT_TIMESTAMP AND revoked_at IS NULL ORDER BY created_at DESC";
    const result = await this.dbPool.query(query);
    return result.rows.map((row) => this.mapRowToRefreshToken(row));
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<RefreshToken[]> {
    const query = `
      SELECT * FROM refresh_tokens 
      WHERE created_at >= $1 AND created_at <= $2 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [startDate, endDate]);
    return result.rows.map((row) => this.mapRowToRefreshToken(row));
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    const query =
      "DELETE FROM refresh_tokens WHERE expires_at < $1 RETURNING id";
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE refresh_tokens 
      SET token_hash = $1
      WHERE created_at < $2
      RETURNING id
    `;
    const result = await this.dbPool.query(query, ["ANONYMIZED", cutoffDate]);
    return result.rows.length;
  }

  async findByKeyVersion(keyVersion: string): Promise<RefreshToken[]> {
    const query =
      "SELECT * FROM refresh_tokens WHERE key_version = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [keyVersion]);
    return result.rows.map((row) => this.mapRowToRefreshToken(row));
  }

  async updateKeyVersion(
    oldVersion: string,
    newVersion: string,
  ): Promise<number> {
    const query =
      "UPDATE refresh_tokens SET key_version = $1 WHERE key_version = $2 RETURNING id";
    const result = await this.dbPool.query(query, [newVersion, oldVersion]);
    return result.rows.length;
  }

  private mapRowToRefreshToken(row: any): RefreshToken {
    return {
      id: row.id,
      userId: row.user_id,
      tokenHash: row.token_hash,
      rotatedFrom: row.rotated_from,
      revokedAt: row.revoked_at,
      keyVersion: row.key_version,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    };
  }
}
