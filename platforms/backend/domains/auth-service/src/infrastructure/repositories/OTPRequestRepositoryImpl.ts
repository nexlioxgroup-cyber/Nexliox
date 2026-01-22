import { Pool } from "pg";
import { OTPRequestRepository } from "../../domain/repositories/OTPRequestRepository";
import { OTPRequest, OTPStatus } from "../../domain/models/OTPRequest";

export class OTPRequestRepositoryImpl implements OTPRequestRepository {
  constructor(private dbPool: Pool) {}

  async create(
    request: Omit<OTPRequest, "id" | "createdAt">,
  ): Promise<OTPRequest> {
    const query = `
      INSERT INTO otp_requests (user_id, phone, code_hash, attempts, status, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      request.userId,
      request.phone,
      request.codeHash,
      request.attempts,
      request.status,
      request.expiresAt,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToOTPRequest(result.rows[0]);
  }

  async findById(id: string): Promise<OTPRequest | null> {
    const query = "SELECT * FROM otp_requests WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToOTPRequest(result.rows[0])
      : null;
  }

  async findByPhone(phone: string): Promise<OTPRequest[]> {
    const query =
      "SELECT * FROM otp_requests WHERE phone = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [phone]);
    return result.rows.map((row) => this.mapRowToOTPRequest(row));
  }

  async findByUserId(userId: string): Promise<OTPRequest[]> {
    const query =
      "SELECT * FROM otp_requests WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToOTPRequest(row));
  }

  async update(id: string, updates: Partial<OTPRequest>): Promise<OTPRequest> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.userId !== undefined) {
      fields.push(`user_id = $${index++}`);
      values.push(updates.userId);
    }

    if (updates.phone !== undefined) {
      fields.push(`phone = $${index++}`);
      values.push(updates.phone);
    }

    if (updates.codeHash !== undefined) {
      fields.push(`code_hash = $${index++}`);
      values.push(updates.codeHash);
    }

    if (updates.attempts !== undefined) {
      fields.push(`attempts = $${index++}`);
      values.push(updates.attempts);
    }

    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }

    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(updates.expiresAt);
    }

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE otp_requests 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToOTPRequest(result.rows[0]);
  }

  async updateStatus(id: string, status: OTPStatus): Promise<OTPRequest> {
    return await this.update(id, { status });
  }

  async delete(id: string): Promise<void> {
    const query = "DELETE FROM otp_requests WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteByUserId(userId: string): Promise<number> {
    const query = "DELETE FROM otp_requests WHERE user_id = $1 RETURNING id";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length;
  }

  async deleteExpired(): Promise<number> {
    const query =
      "DELETE FROM otp_requests WHERE expires_at < CURRENT_TIMESTAMP RETURNING id";
    const result = await this.dbPool.query(query);
    return result.rows.length;
  }

  async findActive(): Promise<OTPRequest[]> {
    const query =
      "SELECT * FROM otp_requests WHERE status = $1 AND expires_at > CURRENT_TIMESTAMP ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [OTPStatus.PENDING]);
    return result.rows.map((row) => this.mapRowToOTPRequest(row));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<OTPRequest[]> {
    const query = `
      SELECT * FROM otp_requests 
      WHERE created_at >= $1 AND created_at <= $2 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [startDate, endDate]);
    return result.rows.map((row) => this.mapRowToOTPRequest(row));
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    const query = "DELETE FROM otp_requests WHERE expires_at < $1 RETURNING id";
    const result = await this.dbPool.query(query, [cutoffDate]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE otp_requests 
      SET phone = $1, code_hash = $2
      WHERE created_at < $3
      RETURNING id
    `;
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      "ANONYMIZED",
      cutoffDate,
    ]);
    return result.rows.length;
  }

  private mapRowToOTPRequest(row: any): OTPRequest {
    return {
      id: row.id,
      userId: row.user_id,
      phone: row.phone,
      codeHash: row.code_hash,
      attempts: row.attempts,
      status: row.status as OTPStatus,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    };
  }
}
