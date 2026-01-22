import { Pool } from "pg";
import { FailedLoginRepository } from "../../domain/repositories/FailedLoginRepository";
import { FailedLogin } from "../../domain/models/FailedLogin";

export class FailedLoginRepositoryImpl implements FailedLoginRepository {
  constructor(private dbPool: Pool) {}

  async create(
    failedLogin: Omit<FailedLogin, "id" | "createdAt">,
  ): Promise<FailedLogin> {
    const query = `
      INSERT INTO failed_logins (identifier, ip_hash, user_agent_hash, count, last_attempt_at, blocked_until)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      failedLogin.identifier,
      failedLogin.ipHash,
      failedLogin.userAgentHash,
      failedLogin.count,
      failedLogin.lastAttemptAt,
      failedLogin.blockedUntil,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToFailedLogin(result.rows[0]);
  }

  async findById(id: string): Promise<FailedLogin | null> {
    const query = "SELECT * FROM failed_logins WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToFailedLogin(result.rows[0])
      : null;
  }

  async findByIdentifier(identifier: string): Promise<FailedLogin | null> {
    const query =
      "SELECT * FROM failed_logins WHERE identifier = $1 ORDER BY last_attempt_at DESC LIMIT 1";
    const result = await this.dbPool.query(query, [identifier]);
    return result.rows.length > 0
      ? this.mapRowToFailedLogin(result.rows[0])
      : null;
  }

  async findByIpHash(ipHash: string): Promise<FailedLogin[]> {
    const query =
      "SELECT * FROM failed_logins WHERE ip_hash = $1 ORDER BY last_attempt_at DESC";
    const result = await this.dbPool.query(query, [ipHash]);
    return result.rows.map((row) => this.mapRowToFailedLogin(row));
  }

  async findByUserId(userId: string): Promise<FailedLogin[]> {
    const query =
      "SELECT * FROM failed_logins WHERE identifier = $1 ORDER BY last_attempt_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToFailedLogin(row));
  }

  async update(
    id: string,
    updates: Partial<FailedLogin>,
  ): Promise<FailedLogin> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.identifier !== undefined) {
      fields.push(`identifier = $${index++}`);
      values.push(updates.identifier);
    }

    if (updates.ipHash !== undefined) {
      fields.push(`ip_hash = $${index++}`);
      values.push(updates.ipHash);
    }

    if (updates.userAgentHash !== undefined) {
      fields.push(`user_agent_hash = $${index++}`);
      values.push(updates.userAgentHash);
    }

    if (updates.count !== undefined) {
      fields.push(`count = $${index++}`);
      values.push(updates.count);
    }

    if (updates.lastAttemptAt !== undefined) {
      fields.push(`last_attempt_at = $${index++}`);
      values.push(updates.lastAttemptAt);
    }

    if (updates.blockedUntil !== undefined) {
      fields.push(`blocked_until = $${index++}`);
      values.push(updates.blockedUntil);
    }

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE failed_logins 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToFailedLogin(result.rows[0]);
  }

  async incrementAttempts(
    identifier: string,
    ipHash: string,
  ): Promise<FailedLogin> {
    const query = `
      UPDATE failed_logins 
      SET count = count + 1, last_attempt_at = CURRENT_TIMESTAMP
      WHERE identifier = $1 AND ip_hash = $2
      RETURNING *
    `;
    const result = await this.dbPool.query(query, [identifier, ipHash]);
    return this.mapRowToFailedLogin(result.rows[0]);
  }

  async resetAttempts(identifier: string): Promise<void> {
    const query = "UPDATE failed_logins SET count = 0 WHERE identifier = $1";
    await this.dbPool.query(query, [identifier]);
  }

  async delete(id: string): Promise<void> {
    const query = "DELETE FROM failed_logins WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteByUserId(userId: string): Promise<number> {
    const query =
      "DELETE FROM failed_logins WHERE identifier = $1 RETURNING id";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length;
  }

  async deleteByIpHash(ipHash: string): Promise<number> {
    const query = "DELETE FROM failed_logins WHERE ip_hash = $1 RETURNING id";
    const result = await this.dbPool.query(query, [ipHash]);
    return result.rows.length;
  }

  async deleteExpired(): Promise<number> {
    const query =
      "DELETE FROM failed_logins WHERE blocked_until < CURRENT_TIMESTAMP AND blocked_until IS NOT NULL RETURNING id";
    const result = await this.dbPool.query(query);
    return result.rows.length;
  }

  async findActive(): Promise<FailedLogin[]> {
    const query =
      "SELECT * FROM failed_logins WHERE blocked_until > CURRENT_TIMESTAMP ORDER BY last_attempt_at DESC";
    const result = await this.dbPool.query(query);
    return result.rows.map((row) => this.mapRowToFailedLogin(row));
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<FailedLogin[]> {
    const query = `
      SELECT * FROM failed_logins 
      WHERE last_attempt_at >= $1 AND last_attempt_at <= $2 
      ORDER BY last_attempt_at DESC
    `;
    const result = await this.dbPool.query(query, [startDate, endDate]);
    return result.rows.map((row) => this.mapRowToFailedLogin(row));
  }

  async deleteOlderThan(cutoffDate: Date): Promise<number> {
    const query =
      "DELETE FROM failed_logins WHERE created_at < $1 RETURNING id";
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE failed_logins 
      SET identifier = $1, ip_hash = $2, user_agent_hash = $3 
      WHERE created_at < $4
      RETURNING id
    `;
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      "ANONYMIZED",
      "ANONYMIZED",
      cutoffDate,
    ]);
    return result.rows.length;
  }

  private mapRowToFailedLogin(row: any): FailedLogin {
    return {
      id: row.id,
      identifier: row.identifier,
      ipHash: row.ip_hash,
      userAgentHash: row.user_agent_hash,
      count: row.count,
      lastAttemptAt: row.last_attempt_at,
      blockedUntil: row.blocked_until,
      createdAt: row.created_at,
    };
  }
}
