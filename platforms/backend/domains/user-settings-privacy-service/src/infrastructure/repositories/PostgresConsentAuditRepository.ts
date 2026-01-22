/**
 * PostgreSQL implementation of Consent Audit Repository
 */

import { Pool } from 'pg';
import { ConsentAudit } from '../../domain/models/ConsentAudit';
import { ConsentAuditRepository } from '../../domain/models/ConsentAuditRepository';

export class PostgresConsentAuditRepository implements ConsentAuditRepository {
  constructor(private readonly pool: Pool) {}

  async findByUserId(userId: string, limit: number = 100, offset: number = 0): Promise<ConsentAudit[]> {
    const query = `
      SELECT id, user_id, action, details, timestamp
      FROM consent_audit
      WHERE user_id = $1
      ORDER BY timestamp DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await this.pool.query(query, [userId, limit, offset]);
    
    return result.rows.map(row => 
      new ConsentAudit(
        row.id,
        row.user_id,
        row.action,
        row.details,
        row.timestamp
      )
    );
  }

  async create(audit: ConsentAudit): Promise<ConsentAudit> {
    const query = `
      INSERT INTO consent_audit (id, user_id, action, details, timestamp)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, user_id, action, details, timestamp
    `;

    const values = [
      audit.id,
      audit.user_id,
      audit.action,
      audit.details,
      audit.timestamp
    ];

    const result = await this.pool.query(query, values);
    const row = result.rows[0];
    
    return new ConsentAudit(
      row.id,
      row.user_id,
      row.action,
      row.details,
      row.timestamp
    );
  }

  async deleteByUserId(userId: string): Promise<void> {
    const query = 'DELETE FROM consent_audit WHERE user_id = $1';
    await this.pool.query(query, [userId]);
  }
}