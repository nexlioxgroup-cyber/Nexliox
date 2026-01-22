import { Pool } from "pg";
import { AuthSessionRepository } from "../../domain/repositories/AuthSessionRepository";
import { AuthSession } from "../../domain/models/AuthSession";

export class AuthSessionRepositoryImpl implements AuthSessionRepository {
  constructor(private dbPool: Pool) {}

  async create(
    session: Omit<AuthSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<AuthSession> {
    const query = `
      INSERT INTO auth_sessions (user_id, device_id, device_metadata, ip_hash, user_agent_hash, refresh_token_hash, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      session.userId,
      session.deviceId,
      JSON.stringify(session.deviceMetadata),
      session.ipHash,
      session.userAgentHash,
      session.refreshTokenHash,
      session.expiresAt,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToAuthSession(result.rows[0]);
  }

  async findById(id: string): Promise<AuthSession | null> {
    const query = "SELECT * FROM auth_sessions WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToAuthSession(result.rows[0])
      : null;
  }

  async findByUserId(userId: string): Promise<AuthSession[]> {
    const query =
      "SELECT * FROM auth_sessions WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToAuthSession(row));
  }

  async findByDeviceId(deviceId: string): Promise<AuthSession[]> {
    const query =
      "SELECT * FROM auth_sessions WHERE device_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [deviceId]);
    return result.rows.map((row) => this.mapRowToAuthSession(row));
  }

  async update(
    id: string,
    updates: Partial<AuthSession>,
  ): Promise<AuthSession> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.userId !== undefined) {
      fields.push(`user_id = $${index++}`);
      values.push(updates.userId);
    }

    if (updates.deviceId !== undefined) {
      fields.push(`device_id = $${index++}`);
      values.push(updates.deviceId);
    }

    if (updates.deviceMetadata !== undefined) {
      fields.push(`device_metadata = $${index++}`);
      values.push(JSON.stringify(updates.deviceMetadata));
    }

    if (updates.ipHash !== undefined) {
      fields.push(`ip_hash = $${index++}`);
      values.push(updates.ipHash);
    }

    if (updates.userAgentHash !== undefined) {
      fields.push(`user_agent_hash = $${index++}`);
      values.push(updates.userAgentHash);
    }

    if (updates.refreshTokenHash !== undefined) {
      fields.push(`refresh_token_hash = $${index++}`);
      values.push(updates.refreshTokenHash);
    }

    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(updates.expiresAt);
    }

    // Always update the updated_at timestamp
    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE auth_sessions 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToAuthSession(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = "DELETE FROM auth_sessions WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteByUserId(userId: string): Promise<number> {
    const query = "DELETE FROM auth_sessions WHERE user_id = $1 RETURNING id";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length;
  }

  async deleteByDeviceId(deviceId: string): Promise<number> {
    const query = "DELETE FROM auth_sessions WHERE device_id = $1 RETURNING id";
    const result = await this.dbPool.query(query, [deviceId]);
    return result.rows.length;
  }

  async deleteExpired(): Promise<number> {
    const query =
      "DELETE FROM auth_sessions WHERE expires_at < CURRENT_TIMESTAMP RETURNING id";
    const result = await this.dbPool.query(query);
    return result.rows.length;
  }

  async findActive(): Promise<AuthSession[]> {
    const query =
      "SELECT * FROM auth_sessions WHERE expires_at > CURRENT_TIMESTAMP ORDER BY created_at DESC";
    const result = await this.dbPool.query(query);
    return result.rows.map((row) => this.mapRowToAuthSession(row));
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<AuthSession[]> {
    const query = `
      SELECT * FROM auth_sessions 
      WHERE created_at >= $1 AND created_at <= $2 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [startDate, endDate]);
    return result.rows.map((row) => this.mapRowToAuthSession(row));
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    const query =
      "DELETE FROM auth_sessions WHERE expires_at < $1 RETURNING id";
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE auth_sessions 
      SET device_id = $1, device_metadata = $2, ip_hash = $3, user_agent_hash = $4
      WHERE created_at < $5
      RETURNING id
    `;
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      JSON.stringify({
        userAgent: "ANONYMIZED",
        platform: "ANONYMIZED",
        browser: "ANONYMIZED",
        os: "ANONYMIZED",
        deviceType: "ANONYMIZED",
      }),
      "ANONYMIZED",
      "ANONYMIZED",
      cutoffDate,
    ]);
    return result.rows.length;
  }

  private mapRowToAuthSession(row: any): AuthSession {
    return {
      id: row.id,
      userId: row.user_id,
      deviceId: row.device_id,
      deviceMetadata: row.device_metadata,
      ipHash: row.ip_hash,
      userAgentHash: row.user_agent_hash,
      refreshTokenHash: row.refresh_token_hash,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
