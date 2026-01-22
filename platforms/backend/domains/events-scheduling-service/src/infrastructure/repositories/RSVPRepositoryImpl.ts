import { Pool, QueryResult } from 'pg';
import { RSVP, RSVPStatus } from '../../domain/models/RSVP';
import { RSVPRepository } from '../../domain/repositories/RSVPRepository';

export class RSVPRepositoryImpl implements RSVPRepository {
  constructor(private db: Pool) {}

  async findById(id: string): Promise<RSVP | null> {
    const query = `
      SELECT id, event_id, user_id, status, expires_at, created_at, updated_at
      FROM rsvps 
      WHERE id = $1
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToRSVP(result.rows[0]) : null;
  }

  async findByEventId(eventId: string): Promise<RSVP[]> {
    const query = `
      SELECT id, event_id, user_id, status, expires_at, created_at, updated_at
      FROM rsvps 
      WHERE event_id = $1
      ORDER BY created_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [eventId]);
    return result.rows.map((row: any) => this.mapRowToRSVP(row));
  }

  async findByUserId(userId: string): Promise<RSVP[]> {
    const query = `
      SELECT id, event_id, user_id, status, expires_at, created_at, updated_at
      FROM rsvps 
      WHERE user_id = $1
      ORDER BY created_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [userId]);
    return result.rows.map((row: any) => this.mapRowToRSVP(row));
  }

  async findByStatus(status: RSVPStatus): Promise<RSVP[]> {
    const query = `
      SELECT id, event_id, user_id, status, expires_at, created_at, updated_at
      FROM rsvps 
      WHERE status = $1
      ORDER BY created_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [status]);
    return result.rows.map((row: any) => this.mapRowToRSVP(row));
  }

  async findByEventAndUser(eventId: string, userId: string): Promise<RSVP | null> {
    const query = `
      SELECT id, event_id, user_id, status, expires_at, created_at, updated_at
      FROM rsvps 
      WHERE event_id = $1 AND user_id = $2
    `;
    const result: QueryResult = await this.db.query(query, [eventId, userId]);
    return result.rows.length > 0 ? this.mapRowToRSVP(result.rows[0]) : null;
  }

  async create(rsvp: Omit<RSVP, 'id' | 'createdAt' | 'updatedAt'>): Promise<RSVP> {
    const query = `
      INSERT INTO rsvps (event_id, user_id, status, expires_at)
      VALUES ($1, $2, $3, $4)
      RETURNING id, event_id, user_id, status, expires_at, created_at, updated_at
    `;
    const values = [
      rsvp.eventId,
      rsvp.userId,
      rsvp.status,
      rsvp.expiresAt
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToRSVP(result.rows[0]);
  }

  async update(id: string, rsvp: Partial<RSVP>): Promise<RSVP> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (rsvp.eventId !== undefined) {
      fields.push(`event_id = $${index++}`);
      values.push(rsvp.eventId);
    }
    if (rsvp.userId !== undefined) {
      fields.push(`user_id = $${index++}`);
      values.push(rsvp.userId);
    }
    if (rsvp.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(rsvp.status);
    }
    if (rsvp.expiresAt !== undefined) {
      fields.push(`expires_at = $${index++}`);
      values.push(rsvp.expiresAt);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const query = `
      UPDATE rsvps 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING id, event_id, user_id, status, expires_at, created_at, updated_at
    `;

    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('RSVP not found');
    }
    return this.mapRowToRSVP(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM rsvps WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rowCount! > 0;
  }

  private mapRowToRSVP(row: any): RSVP {
    return {
      id: row.id,
      eventId: row.event_id,
      userId: row.user_id,
      status: row.status as RSVPStatus,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}