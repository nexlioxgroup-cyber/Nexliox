import { Message, MessageType } from "../../domain/models/Message";
import { MessageRepository } from "../../domain/repositories/MessageRepository";
import { PostgreSQLRepository } from "./PostgreSQLRepository";

export class PostgreSQLMessageRepository
  extends PostgreSQLRepository
  implements MessageRepository
{
  async create(
    message: Omit<Message, "id" | "createdAt" | "updatedAt" | "sequenceNumber">,
  ): Promise<Message> {
    const sql = `
      INSERT INTO messages (conversation_id, sender_id, seq_no, content_type, content_ref, metadata, expires_at, is_encrypted, encryption_key_id, encrypted_content)
      VALUES ($1, $2, NEXTVAL('message_seq'), $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const params = [
      message.conversationId,
      message.senderId,
      message.contentType,
      message.contentRef,
      JSON.stringify(message.metadata),
      message.expiresAt,
      message.isEncrypted || false,
      message.encryptionKeyId,
      message.encryptedContent,
    ];

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findById(id: string): Promise<Message | null> {
    const sql = `
      SELECT * FROM messages
      WHERE id = $1 AND deleted_at IS NULL
    `;

    const result = await this.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToCamelCase(result.rows[0]);
  }

  async findByConversationId(
    conversationId: string,
    limit: number = 50,
    offset: number = 0,
  ): Promise<Message[]> {
    const sql = `
      SELECT * FROM messages
      WHERE conversation_id = $1 AND deleted_at IS NULL
      ORDER BY seq_no DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await this.query(sql, [conversationId, limit, offset]);
    return this.mapToCamelCase(result.rows);
  }

  async findByContentType(contentType: MessageType): Promise<Message[]> {
    const sql = `
      SELECT * FROM messages
      WHERE content_type = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;

    const result = await this.query(sql, [contentType]);
    return this.mapToCamelCase(result.rows);
  }

  async searchMessages(query: string, limit: number = 50, offset: number = 0): Promise<Message[]> {
    // Use parameterized query to prevent SQL injection
    const sql = `
      SELECT * FROM messages
      WHERE (metadata->>'content' ILIKE $1 OR content_ref ILIKE $1) 
      AND deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;

    // Add wildcards for partial matching
    const searchPattern = `%${query}%`;
    
    const result = await this.query(sql, [searchPattern, limit, offset]);
    return this.mapToCamelCase(result.rows);
  }

  async update(id: string, updates: Partial<Message>): Promise<Message> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.contentType !== undefined) {
      fields.push(`content_type = $${paramIndex++}`);
      params.push(updates.contentType);
    }

    if (updates.contentRef !== undefined) {
      fields.push(`content_ref = $${paramIndex++}`);
      params.push(updates.contentRef);
    }

    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${paramIndex++}`);
      params.push(JSON.stringify(updates.metadata));
    }

    if (updates.isEncrypted !== undefined) {
      fields.push(`is_encrypted = $${paramIndex++}`);
      params.push(updates.isEncrypted);
    }

    if (updates.encryptionKeyId !== undefined) {
      fields.push(`encryption_key_id = $${paramIndex++}`);
      params.push(updates.encryptionKeyId);
    }

    if (updates.encryptedContent !== undefined) {
      fields.push(`encrypted_content = $${paramIndex++}`);
      params.push(updates.encryptedContent);
    }

    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${paramIndex++}`);
      params.push(updates.expiresAt);
    }

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const sql = `
      UPDATE messages
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const sql = `
      DELETE FROM messages
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async softDelete(id: string): Promise<void> {
    const sql = `
      UPDATE messages
      SET deleted_at = NOW()
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async findExpiredMessages(limit: number = 100): Promise<Message[]> {
    const sql = `
      SELECT * FROM messages
      WHERE expires_at < NOW() AND deleted_at IS NULL
      ORDER BY expires_at ASC
      LIMIT $1
    `;

    const result = await this.query(sql, [limit]);
    return this.mapToCamelCase(result.rows);
  }

  async archiveOldMessages(
    conversationId: string,
    cutoffDate: Date,
  ): Promise<number> {
    const sql = `
      UPDATE messages
      SET deleted_at = NOW()
      WHERE conversation_id = $1 AND created_at < $2 AND deleted_at IS NULL
    `;

    const result = await this.query(sql, [conversationId, cutoffDate]);
    return result.rowCount || 0;
  }

  async deleteByUserId(userId: string): Promise<void> {
    const sql = `
      UPDATE messages
      SET deleted_at = NOW()
      WHERE sender_id = $1 AND deleted_at IS NULL
    `;

    await this.query(sql, [userId]);
  }

  async exportByUserId(userId: string): Promise<Message[]> {
    const sql = `
      SELECT * FROM messages
      WHERE sender_id = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;

    const result = await this.query(sql, [userId]);
    return this.mapToCamelCase(result.rows);
  }
}
