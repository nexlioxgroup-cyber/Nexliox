import { Pool, QueryResult } from 'pg';
import { EdgeAuditRepository } from '../../domain/repositories/EdgeAuditRepository';
import { EdgeAudit } from '../../domain/models/EdgeAudit';
import { v4 as uuidv4 } from 'uuid';

export class PostgreSQLEdgeAuditRepository implements EdgeAuditRepository {
  constructor(private dbPool: Pool) {}

  async create(audit: Omit<EdgeAudit, 'id' | 'createdAt'>): Promise<EdgeAudit> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO edge_audit (id, from_user_id, to_user_id, action, metadata, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`;

    const values = [
      id,
      audit.fromUserId,
      audit.toUserId,
      audit.action,
      audit.metadata || {},
      now
    ];

    const result: QueryResult = await this.dbPool.query(query, values);
    return this.mapRowToEdgeAudit(result.rows[0]);
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<EdgeAudit[]> {
    const query = `
      SELECT * FROM edge_audit 
      WHERE from_user_id = $1 OR to_user_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3`;

    const values = [userId, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdgeAudit(row));
  }

  async findByAction(action: string, limit: number, offset: number): Promise<EdgeAudit[]> {
    const query = `
      SELECT * FROM edge_audit 
      WHERE action = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3`;

    const values = [action, limit, offset];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rows.map(row => this.mapRowToEdgeAudit(row));
  }

  async deleteOlderThan(date: Date): Promise<number> {
    const query = 'DELETE FROM edge_audit WHERE created_at < $1';
    const values = [date];
    const result: QueryResult = await this.dbPool.query(query, values);

    return result.rowCount || 0;
  }

  private mapRowToEdgeAudit(row: any): EdgeAudit {
    return {
      id: row.id,
      fromUserId: row.from_user_id,
      toUserId: row.to_user_id,
      action: row.action,
      metadata: row.metadata,
      createdAt: row.created_at
    };
  }
}