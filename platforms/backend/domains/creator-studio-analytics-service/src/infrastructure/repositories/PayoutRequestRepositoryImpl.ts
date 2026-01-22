import { PayoutRequest, PayoutStatus } from "../../domain/models/PayoutRequest";
import { PayoutRequestRepository } from "../../domain/repositories/PayoutRequestRepository";
import DatabaseConnection from "../database/DatabaseConnection";
import { v4 as uuidv4 } from "uuid";

export class PayoutRequestRepositoryImpl implements PayoutRequestRepository {
  private db: DatabaseConnection;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  async findById(id: string): Promise<PayoutRequest | null> {
    const query = `
      SELECT id, creator_id, amount, currency, status, scheduled_at, processed_at, failure_reason, created_at, updated_at
      FROM payout_requests
      WHERE id = $1
    `;

    const result = await this.db.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      creatorId: row.creator_id,
      amount: parseFloat(row.amount),
      currency: row.currency,
      status: row.status as PayoutStatus,
      scheduledAt: new Date(row.scheduled_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      failureReason: row.failure_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async findByCreatorId(creatorId: string): Promise<PayoutRequest[]> {
    const query = `
      SELECT id, creator_id, amount, currency, status, scheduled_at, processed_at, failure_reason, created_at, updated_at
      FROM payout_requests
      WHERE creator_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.db.query(query, [creatorId]);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      amount: parseFloat(row.amount),
      currency: row.currency,
      status: row.status as PayoutStatus,
      scheduledAt: new Date(row.scheduled_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      failureReason: row.failure_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  async create(
    payout: Omit<PayoutRequest, "id" | "createdAt" | "updatedAt">,
  ): Promise<PayoutRequest> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO payout_requests (id, creator_id, amount, currency, status, scheduled_at, processed_at, failure_reason, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, creator_id, amount, currency, status, scheduled_at, processed_at, failure_reason, created_at, updated_at
    `;

    const values = [
      id,
      payout.creatorId,
      payout.amount,
      payout.currency,
      payout.status,
      payout.scheduledAt,
      payout.processedAt,
      payout.failureReason,
      now,
      now,
    ];

    const result = await this.db.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      creatorId: row.creator_id,
      amount: parseFloat(row.amount),
      currency: row.currency,
      status: row.status as PayoutStatus,
      scheduledAt: new Date(row.scheduled_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      failureReason: row.failure_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async update(
    id: string,
    updates: Partial<PayoutRequest>,
  ): Promise<PayoutRequest> {
    const now = new Date();
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Build dynamic update query
    if (updates.creatorId !== undefined) {
      fields.push(`creator_id = $${paramCount}`);
      values.push(updates.creatorId);
      paramCount++;
    }

    if (updates.amount !== undefined) {
      fields.push(`amount = $${paramCount}`);
      values.push(updates.amount);
      paramCount++;
    }

    if (updates.currency !== undefined) {
      fields.push(`currency = $${paramCount}`);
      values.push(updates.currency);
      paramCount++;
    }

    if (updates.status !== undefined) {
      fields.push(`status = $${paramCount}`);
      values.push(updates.status);
      paramCount++;
    }

    if (updates.scheduledAt !== undefined) {
      fields.push(`scheduled_at = $${paramCount}`);
      values.push(updates.scheduledAt);
      paramCount++;
    }

    if (updates.processedAt !== undefined) {
      fields.push(`processed_at = $${paramCount}`);
      values.push(updates.processedAt);
      paramCount++;
    }

    if (updates.failureReason !== undefined) {
      fields.push(`failure_reason = $${paramCount}`);
      values.push(updates.failureReason);
      paramCount++;
    }

    fields.push(`updated_at = $${paramCount}`);
    values.push(now);
    values.push(id); // for WHERE clause

    const query = `
      UPDATE payout_requests
      SET ${fields.join(", ")}
      WHERE id = $${paramCount}
      RETURNING id, creator_id, amount, currency, status, scheduled_at, processed_at, failure_reason, created_at, updated_at
    `;

    const result = await this.db.query(query, values);

    if (result.rows.length === 0) {
      throw new Error("Payout request not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      creatorId: row.creator_id,
      amount: parseFloat(row.amount),
      currency: row.currency,
      status: row.status as PayoutStatus,
      scheduledAt: new Date(row.scheduled_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      failureReason: row.failure_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async updateStatus(
    id: string,
    status: PayoutStatus,
    failureReason?: string,
  ): Promise<PayoutRequest> {
    const updates: Partial<PayoutRequest> = { status };
    if (failureReason !== undefined) {
      updates.failureReason = failureReason;
    }
    if (
      status === PayoutStatus.PROCESSING ||
      status === PayoutStatus.COMPLETED
    ) {
      updates.processedAt = new Date();
    }
    return this.update(id, updates);
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM payout_requests WHERE id = $1";
    const result = await this.db.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }

  async findPendingPayouts(): Promise<PayoutRequest[]> {
    const query = `
      SELECT id, creator_id, amount, currency, status, scheduled_at, processed_at, failure_reason, created_at, updated_at
      FROM payout_requests
      WHERE status = 'pending'
      ORDER BY scheduled_at ASC
    `;

    const result = await this.db.query(query);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      amount: parseFloat(row.amount),
      currency: row.currency,
      status: row.status as PayoutStatus,
      scheduledAt: new Date(row.scheduled_at),
      processedAt: row.processed_at ? new Date(row.processed_at) : undefined,
      failureReason: row.failure_reason,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }
}
