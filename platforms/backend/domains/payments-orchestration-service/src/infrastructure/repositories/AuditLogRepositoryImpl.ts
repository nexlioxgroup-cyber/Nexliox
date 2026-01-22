import { Pool } from 'pg';
import { AuditLog } from '../../domain/models/AuditLog';
import { AuditLogRepository } from '../../domain/repositories/AuditLogRepository';
import { getConfig } from '../../bootstrap/config';

export class AuditLogRepositoryImpl implements AuditLogRepository {
  private pool: Pool;

  constructor() {
    const config = getConfig();
    this.pool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      database: config.postgresDatabase,
      user: config.postgresUser,
      password: config.postgresPassword,
    });
  }

  async save(log: AuditLog): Promise<void> {
    const query = `
      INSERT INTO audit_logs (id, user_id, action, resource_type, resource_id, details, ip_address, user_agent, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;
    
    const values = [
      log.id,
      log.userId,
      log.action,
      log.resourceType,
      log.resourceId,
      log.details,
      log.ipAddress,
      log.userAgent,
      log.createdAt,
    ];
    
    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<AuditLog | null> {
    const query = 'SELECT * FROM audit_logs WHERE id = $1';
    const values = [id];
    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC';
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByAction(action: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE action = $1 ORDER BY created_at DESC';
    const values = [action];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByResourceType(resourceType: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE resource_type = $1 ORDER BY created_at DESC';
    const values = [resourceType];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM audit_logs WHERE id = $1';
    const values = [id];
    await this.pool.query(query, values);
  }

  async deleteOlderThan(date: Date): Promise<number> {
    const query = 'DELETE FROM audit_logs WHERE created_at < $1';
    const values = [date];
    const result = await this.pool.query(query, values);
    return result.rowCount ? result.rowCount : 0;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}