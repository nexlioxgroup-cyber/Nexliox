import { Pool } from "pg";
import { AccountMergeRepository } from "../../domain/repositories/AccountMergeRepository";
import { AccountMerge, MergeStatus } from "../../domain/models/AccountMerge";

export class AccountMergeRepositoryImpl implements AccountMergeRepository {
  constructor(private dbPool: Pool) {}

  async create(
    merge: Omit<AccountMerge, "id" | "createdAt" | "updatedAt">,
  ): Promise<AccountMerge> {
    const query = `
      INSERT INTO account_merges (source_user_id, target_user_id, risk_score, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const values = [
      merge.sourceUserId,
      merge.targetUserId,
      merge.riskScore,
      merge.status,
    ];

    const result = await this.dbPool.query(query, values);
    return this.mapRowToAccountMerge(result.rows[0]);
  }

  async findById(id: string): Promise<AccountMerge | null> {
    const query = "SELECT * FROM account_merges WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToAccountMerge(result.rows[0])
      : null;
  }

  async findBySourceUserId(sourceUserId: string): Promise<AccountMerge[]> {
    const query =
      "SELECT * FROM account_merges WHERE source_user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [sourceUserId]);
    return result.rows.map((row) => this.mapRowToAccountMerge(row));
  }

  async findByTargetUserId(targetUserId: string): Promise<AccountMerge[]> {
    const query =
      "SELECT * FROM account_merges WHERE target_user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [targetUserId]);
    return result.rows.map((row) => this.mapRowToAccountMerge(row));
  }

  async findByStatus(status: MergeStatus): Promise<AccountMerge[]> {
    const query =
      "SELECT * FROM account_merges WHERE status = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [status]);
    return result.rows.map((row) => this.mapRowToAccountMerge(row));
  }

  async update(
    id: string,
    updates: Partial<AccountMerge>,
  ): Promise<AccountMerge> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.sourceUserId !== undefined) {
      fields.push(`source_user_id = $${index++}`);
      values.push(updates.sourceUserId);
    }

    if (updates.targetUserId !== undefined) {
      fields.push(`target_user_id = $${index++}`);
      values.push(updates.targetUserId);
    }

    if (updates.riskScore !== undefined) {
      fields.push(`risk_score = $${index++}`);
      values.push(updates.riskScore);
    }

    if (updates.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }

    // Always update the updated_at timestamp
    fields.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id); // For the WHERE clause

    const query = `
      UPDATE account_merges 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return this.mapRowToAccountMerge(result.rows[0]);
  }

  async updateStatus(id: string, status: MergeStatus): Promise<AccountMerge> {
    return await this.update(id, { status });
  }

  async delete(id: string): Promise<void> {
    const query = "DELETE FROM account_merges WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async findActive(): Promise<AccountMerge[]> {
    const query =
      "SELECT * FROM account_merges WHERE status = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [MergeStatus.PENDING]);
    return result.rows.map((row) => this.mapRowToAccountMerge(row));
  }

  async findByDateRange(
    startDate: Date,
    endDate: Date,
  ): Promise<AccountMerge[]> {
    const query = `
      SELECT * FROM account_merges 
      WHERE created_at >= $1 AND created_at <= $2 
      ORDER BY created_at DESC
    `;
    const result = await this.dbPool.query(query, [startDate, endDate]);
    return result.rows.map((row) => this.mapRowToAccountMerge(row));
  }

  async findByUserId(userId: string): Promise<AccountMerge[]> {
    const query =
      "SELECT * FROM account_merges WHERE source_user_id = $1 OR target_user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToAccountMerge(row));
  }

  async deleteByUserId(userId: string): Promise<number> {
    const query =
      "DELETE FROM account_merges WHERE source_user_id = $1 OR target_user_id = $1 RETURNING id";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.length;
  }

  async deleteCompletedOlderThan(cutoffDate: Date): Promise<number> {
    const query =
      "DELETE FROM account_merges WHERE status = $1 AND created_at < $2 RETURNING id";
    const result = await this.dbPool.query(query, ["completed", cutoffDate]);
    return result.rows.length;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    const query = `
      UPDATE account_merges 
      SET source_user_id = $1, target_user_id = $2 
      WHERE created_at < $3 AND status = $4
      RETURNING id
    `;
    const result = await this.dbPool.query(query, [
      "ANONYMIZED",
      "ANONYMIZED",
      cutoffDate,
      "completed",
    ]);
    return result.rows.length;
  }

  private mapRowToAccountMerge(row: any): AccountMerge {
    return {
      id: row.id,
      sourceUserId: row.source_user_id,
      targetUserId: row.target_user_id,
      riskScore: row.risk_score,
      status: row.status as MergeStatus,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
