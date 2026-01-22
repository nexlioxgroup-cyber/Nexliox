import { CallSession } from "../../domain/models/CallSession";
import { CallSessionRepository } from "../../domain/repositories/CallSessionRepository";
import { PostgreSQLRepository } from "./PostgreSQLRepository";

export class PostgreSQLCallSessionRepository
  extends PostgreSQLRepository
  implements CallSessionRepository
{
  async create(
    session: Omit<CallSession, "id" | "createdAt">,
  ): Promise<CallSession> {
    const sql = `
      INSERT INTO call_sessions (conversation_id, participants, recording_ref, started_at)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;

    const params = [
      session.conversationId,
      JSON.stringify(session.participants),
      session.recordingRef,
      session.startedAt,
    ];

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findById(id: string): Promise<CallSession | null> {
    const sql = `
      SELECT * FROM call_sessions
      WHERE id = $1
    `;

    const result = await this.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToCamelCase(result.rows[0]);
  }

  async findByConversationId(conversationId: string): Promise<CallSession[]> {
    const sql = `
      SELECT * FROM call_sessions
      WHERE conversation_id = $1
      ORDER BY started_at DESC
    `;

    const result = await this.query(sql, [conversationId]);
    return this.mapToCamelCase(result.rows);
  }

  async update(
    id: string,
    updates: Partial<CallSession>,
  ): Promise<CallSession> {
    const fields: string[] = [];
    const params: any[] = [];
    let paramIndex = 1;

    if (updates.participants !== undefined) {
      fields.push(`participants = $${paramIndex++}`);
      params.push(JSON.stringify(updates.participants));
    }

    if (updates.recordingRef !== undefined) {
      fields.push(`recording_ref = $${paramIndex++}`);
      params.push(updates.recordingRef);
    }

    if (updates.endedAt !== undefined) {
      fields.push(`ended_at = $${paramIndex++}`);
      params.push(updates.endedAt);
    }

    params.push(id);

    const sql = `
      UPDATE call_sessions
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async endSession(id: string, endedAt: Date): Promise<CallSession> {
    const sql = `
      UPDATE call_sessions
      SET ended_at = $1
      WHERE id = $2
      RETURNING *
    `;

    const result = await this.query(sql, [endedAt, id]);
    return this.mapToCamelCase(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const sql = `
      DELETE FROM call_sessions
      WHERE id = $1
    `;

    await this.query(sql, [id]);
  }

  async findCallSessionsWithUnprocessedRecordings(): Promise<CallSession[]> {
    // Find call sessions that have ended but have raw recordings that need processing
    // This is a simplified implementation - in a real system, you might have a more complex
    // way to identify unprocessed recordings
    const sql = `
      SELECT * FROM call_sessions
      WHERE ended_at IS NOT NULL 
      AND recording_ref IS NOT NULL
      AND recording_ref LIKE '%raw%'
      ORDER BY ended_at ASC
    `;

    const result = await this.query(sql, []);
    return this.mapToCamelCase(result.rows);
  }

  async findCallSessionsWithExpiredRecordings(
    cutoffDate: Date,
  ): Promise<CallSession[]> {
    // Find call sessions with recordings that are older than the cutoff date
    const sql = `
      SELECT * FROM call_sessions
      WHERE recording_ref IS NOT NULL
      AND created_at < $1
      ORDER BY created_at ASC
    `;

    const result = await this.query(sql, [cutoffDate]);
    return this.mapToCamelCase(result.rows);
  }
}
