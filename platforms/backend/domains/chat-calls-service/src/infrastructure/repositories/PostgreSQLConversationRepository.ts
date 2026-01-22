import {
  Conversation,
  ConversationType,
} from "../../domain/models/Conversation";
import { ConversationRepository } from "../../domain/repositories/ConversationRepository";
import { PostgreSQLRepository } from "./PostgreSQLRepository";

export class PostgreSQLConversationRepository
  extends PostgreSQLRepository
  implements ConversationRepository
{
  async create(
    conversation: Omit<Conversation, "id" | "createdAt" | "updatedAt">,
  ): Promise<Conversation> {
    const sql = `
      INSERT INTO conversations (type, title, creator_id, meta, e2ee_enabled, e2ee_public_key, e2ee_key_signature)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const params = [
      conversation.type,
      conversation.title,
      conversation.creatorId,
      JSON.stringify(conversation.meta),
      conversation.e2eeEnabled || false,
      conversation.e2eePublicKey,
      conversation.e2eeKeySignature,
    ];

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findById(id: string): Promise<Conversation | null> {
    const sql = `
      SELECT * FROM conversations
      WHERE id = $1 AND deleted_at IS NULL
    `;

    const result = await this.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToCamelCase(result.rows[0]);
  }

  async findByCreatorId(creatorId: string): Promise<Conversation[]> {
    const sql = `
      SELECT * FROM conversations
      WHERE creator_id = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;

    const result = await this.query(sql, [creatorId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByType(type: ConversationType): Promise<Conversation[]> {
    const sql = `
      SELECT * FROM conversations
      WHERE type = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;

    const result = await this.query(sql, [type]);
    return this.mapToCamelCase(result.rows);
  }

  async update(
    id: string,
    updates: Partial<Conversation>,
  ): Promise<Conversation> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.type !== undefined) {
      fields.push(`type = $${paramIndex++}`);
      params.push(updates.type);
    }

    if (updates.title !== undefined) {
      fields.push(`title = $${paramIndex++}`);
      params.push(updates.title);
    }

    if (updates.meta !== undefined) {
      fields.push(`meta = $${paramIndex++}`);
      params.push(JSON.stringify(updates.meta));
    }

    if (updates.e2eeEnabled !== undefined) {
      fields.push(`e2ee_enabled = $${paramIndex++}`);
      params.push(updates.e2eeEnabled);
    }

    if (updates.e2eePublicKey !== undefined) {
      fields.push(`e2ee_public_key = $${paramIndex++}`);
      params.push(updates.e2eePublicKey);
    }

    if (updates.e2eeKeySignature !== undefined) {
      fields.push(`e2ee_key_signature = $${paramIndex++}`);
      params.push(updates.e2eeKeySignature);
    }

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const sql = `
      UPDATE conversations
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const sql = `
      DELETE FROM conversations
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async softDelete(id: string): Promise<void> {
    const sql = `
      UPDATE conversations
      SET deleted_at = NOW()
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async findConversationsWithOldMessages(
    cutoffDate: Date,
    minMessageCount: number,
  ): Promise<Conversation[]> {
    const sql = `
      SELECT c.*
      FROM conversations c
      JOIN (
        SELECT conversation_id, COUNT(*) as message_count, MIN(created_at) as oldest_message_date
        FROM messages
        WHERE deleted_at IS NULL
        GROUP BY conversation_id
        HAVING COUNT(*) >= $1 AND MIN(created_at) < $2
      ) m ON c.id = m.conversation_id
      WHERE c.deleted_at IS NULL
      ORDER BY c.created_at DESC
    `;

    const result = await this.query(sql, [minMessageCount, cutoffDate]);
    return this.mapToCamelCase(result.rows);
  }

  async deleteByUserId(userId: string): Promise<void> {
    // Delete conversations where user is the creator
    const sql = `
      UPDATE conversations
      SET deleted_at = NOW()
      WHERE creator_id = $1 AND deleted_at IS NULL
    `;

    await this.query(sql, [userId]);
  }

  async exportByUserId(userId: string): Promise<Conversation[]> {
    // Export conversations where user is the creator
    const sql = `
      SELECT * FROM conversations
      WHERE creator_id = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;

    const result = await this.query(sql, [userId]);
    return this.mapToCamelCase(result.rows);
  }
}
