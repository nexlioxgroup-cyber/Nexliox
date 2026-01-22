import { Pool } from "pg";
import { ReactionRepository } from "../../domain/repositories/ReactionRepository";
import { Reaction } from "../../domain/models/Reaction";

export class PostgreSQLReactionRepository implements ReactionRepository {
  constructor(private dbPool: Pool) {}

  async create(
    reaction: Omit<Reaction, "id" | "createdAt" | "updatedAt">,
  ): Promise<Reaction> {
    const sql = `
      INSERT INTO message_reactions (message_id, user_id, reaction_type)
      VALUES ($1, $2, $3)
      RETURNING *
    `;

    const params = [reaction.messageId, reaction.userId, reaction.reactionType];

    const result = await this.dbPool.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findByMessageId(messageId: string): Promise<Reaction[]> {
    const sql = `
      SELECT * FROM message_reactions
      WHERE message_id = $1
      ORDER BY created_at ASC
    `;

    const result = await this.dbPool.query(sql, [messageId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByUserId(userId: string): Promise<Reaction[]> {
    const sql = `
      SELECT * FROM message_reactions
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    const result = await this.dbPool.query(sql, [userId]);
    return this.mapToCamelCase(result.rows);
  }

  async findByMessageUserAndType(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<Reaction | null> {
    const sql = `
      SELECT * FROM message_reactions
      WHERE message_id = $1 AND user_id = $2 AND reaction_type = $3
    `;

    const result = await this.dbPool.query(sql, [
      messageId,
      userId,
      reactionType,
    ]);
    if (result.rows.length === 0) {
      return null;
    }
    return this.mapToCamelCase(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const sql = `
      DELETE FROM message_reactions
      WHERE id = $1
    `;

    await this.dbPool.query(sql, [id]);
  }

  async deleteByMessageUserAndType(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<boolean> {
    const sql = `
      DELETE FROM message_reactions
      WHERE message_id = $1 AND user_id = $2 AND reaction_type = $3
    `;

    const result = await this.dbPool.query(sql, [
      messageId,
      userId,
      reactionType,
    ]);
    return (result.rowCount || 0) > 0;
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
