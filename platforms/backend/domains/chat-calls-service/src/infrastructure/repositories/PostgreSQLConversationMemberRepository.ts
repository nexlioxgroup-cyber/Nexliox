import { ConversationMember } from "../../domain/models/ConversationMember";
import { ConversationMemberRepository } from "../../domain/repositories/ConversationMemberRepository";
import { PostgreSQLRepository } from "./PostgreSQLRepository";

export class PostgreSQLConversationMemberRepository
  extends PostgreSQLRepository
  implements ConversationMemberRepository
{
  async create(
    member: Omit<ConversationMember, "id" | "createdAt" | "updatedAt">,
  ): Promise<ConversationMember> {
    const sql = `
      INSERT INTO convo_members (conversation_id, user_id, role, last_read_msg_id, joined_at, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const params = [
      member.conversationId,
      member.userId,
      member.role,
      member.lastReadMessageId,
      member.joinedAt,
      member.expiresAt,
    ];

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findByConversationId(
    conversationId: string,
  ): Promise<ConversationMember[]> {
    const sql = `
      SELECT * FROM convo_members
      WHERE conversation_id = $1
      ORDER BY joined_at ASC
    `;

    const result = await this.query(sql, [conversationId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByUserId(userId: string): Promise<ConversationMember[]> {
    const sql = `
      SELECT * FROM convo_members
      WHERE user_id = $1
      ORDER BY joined_at DESC
    `;

    const result = await this.query(sql, [userId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByConversationIdAndUserId(
    conversationId: string,
    userId: string,
  ): Promise<ConversationMember | null> {
    const sql = `
      SELECT * FROM convo_members
      WHERE conversation_id = $1 AND user_id = $2
    `;

    const result = await this.query(sql, [conversationId, userId]);
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToCamelCase(result.rows[0]);
  }

  async update(
    id: string,
    updates: Partial<ConversationMember>,
  ): Promise<ConversationMember> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.role !== undefined) {
      fields.push(`role = $${paramIndex++}`);
      params.push(updates.role);
    }

    if (updates.lastReadMessageId !== undefined) {
      fields.push(`last_read_msg_id = $${paramIndex++}`);
      params.push(updates.lastReadMessageId);
    }

    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${paramIndex++}`);
      params.push(updates.expiresAt);
    }

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const sql = `
      UPDATE convo_members
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const sql = `
      DELETE FROM convo_members
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async deleteByConversationId(conversationId: string): Promise<void> {
    const sql = `
      DELETE FROM convo_members
      WHERE conversation_id = $1
    `;

    await this.query(sql, [conversationId]);
  }

  async deleteByUserId(userId: string): Promise<void> {
    // Delete conversation members for a specific user
    const sql = `
      DELETE FROM convo_members
      WHERE user_id = $1
    `;

    await this.query(sql, [userId]);
  }

  async exportByUserId(userId: string): Promise<ConversationMember[]> {
    // Export conversation members for a specific user
    const sql = `
      SELECT * FROM convo_members
      WHERE user_id = $1
      ORDER BY joined_at DESC
    `;

    const result = await this.query(sql, [userId]);
    return this.mapToCamelCase(result.rows);
  }
}
