import { Pool } from "pg";
import {
  OfflineMessage,
  OfflineMessageRepository,
} from "../../domain/models/OfflineMessage";

export class PostgreSQLOfflineMessageRepository implements OfflineMessageRepository {
  constructor(private dbPool: Pool) {}

  async create(
    offlineMessage: Omit<
      OfflineMessage,
      "id" | "createdAt" | "retryCount" | "status"
    >,
  ): Promise<OfflineMessage> {
    const sql = `
      INSERT INTO offline_messages (user_id, conversation_id, message_id)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const params = [
      offlineMessage.userId,
      offlineMessage.conversationId,
      offlineMessage.messageId,
    ];

    const result = await this.dbPool.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findPendingByUserId(
    userId: string,
    limit: number = 100,
  ): Promise<OfflineMessage[]> {
    const sql = `
      SELECT * FROM offline_messages
      WHERE user_id = $1 AND status = 'pending'
      ORDER BY created_at ASC
      LIMIT $2
    `;

    const result = await this.dbPool.query(sql, [userId, limit]);
    return this.mapToCamelCase(result.rows);
  }

  async updateStatus(
    id: string,
    status: "delivered" | "failed",
    deliveredAt?: Date,
  ): Promise<void> {
    const sql = `
      UPDATE offline_messages
      SET status = $1, delivered_at = $2, last_attempt_at = NOW()
      WHERE id = $3
    `;

    const params = [status, deliveredAt || null, id];
    await this.dbPool.query(sql, params);
  }

  async incrementRetryCount(id: string): Promise<void> {
    const sql = `
      UPDATE offline_messages
      SET retry_count = retry_count + 1, last_attempt_at = NOW()
      WHERE id = $1
    `;

    await this.dbPool.query(sql, [id]);
  }

  async deleteDeliveredOlderThan(date: Date): Promise<number> {
    const sql = `
      DELETE FROM offline_messages
      WHERE status = 'delivered' AND delivered_at < $1
    `;

    const result = await this.dbPool.query(sql, [date.toISOString()]);
    return result.rowCount || 0;
  }

  private mapToCamelCase(row: any): any {
    if (!row) return null;

    const camelCaseRow: any = {};
    for (const key in row) {
      if (row.hasOwnProperty(key)) {
        const camelCaseKey = key.replace(/_([a-z])/g, (g) =>
          g[1].toUpperCase(),
        );
        camelCaseRow[camelCaseKey] = row[key];
      }
    }
    return camelCaseRow;
  }
}
