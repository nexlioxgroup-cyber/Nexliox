import { MessageStatus, MessageStatusType } from "../../domain/models/Message";
import { MessageStatusRepository } from "../../domain/repositories/MessageStatusRepository";
import { PostgreSQLRepository } from "./PostgreSQLRepository";

export class PostgreSQLMessageStatusRepository
  extends PostgreSQLRepository
  implements MessageStatusRepository
{
  async create(
    status: Omit<MessageStatus, "id" | "createdAt" | "updatedAt">,
  ): Promise<MessageStatus> {
    const sql = `
      INSERT INTO message_status (message_id, user_id, status)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const params = [status.messageId, status.userId, status.status];

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findByMessageId(messageId: string): Promise<MessageStatus[]> {
    const sql = `
      SELECT * FROM message_status
      WHERE message_id = $1
      ORDER BY created_at ASC
    `;

    const result = await this.query(sql, [messageId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByUserId(userId: string): Promise<MessageStatus[]> {
    const sql = `
      SELECT * FROM message_status
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.query(sql, [userId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByMessageIdAndUserId(
    messageId: string,
    userId: string,
  ): Promise<MessageStatus | null> {
    const sql = `
      SELECT * FROM message_status
      WHERE message_id = $1 AND user_id = $2
    `;

    const result = await this.query(sql, [messageId, userId]);
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToCamelCase(result.rows[0]);
  }

  async update(
    id: string,
    updates: Partial<MessageStatus>,
  ): Promise<MessageStatus> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${paramIndex++}`);
      params.push(updates.status);
    }

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const sql = `
      UPDATE message_status
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const sql = `
      DELETE FROM message_status
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async findUndeliveredMessages(
    limit: number = 100,
  ): Promise<Array<{ messageId: string; userId: string }>> {
    const sql = `
      SELECT ms.message_id, ms.user_id
      FROM message_status ms
      JOIN messages m ON ms.message_id = m.id
      WHERE ms.status = 'sent'
        AND m.deleted_at IS NULL
      ORDER BY m.created_at ASC
      LIMIT $1
    `;

    const result = await this.query(sql, [limit]);
    return result.rows.map((row: any) => ({
      messageId: row.message_id,
      userId: row.user_id,
    }));
  }
}
