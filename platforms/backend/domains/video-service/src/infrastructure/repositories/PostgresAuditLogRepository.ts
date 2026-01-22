import { Pool } from 'pg';
import { AuditLogRepository } from '../../domain/repositories/AuditLogRepository';
import { AuditLog } from '../../domain/models/AuditLog';

export class PostgresAuditLogRepository implements AuditLogRepository {
  constructor(private dbPool: Pool) {}

  async create(auditLog: AuditLog): Promise<AuditLog> {
    const query = `
      INSERT INTO audit_logs (
        id, user_id, action, resource_type, resource_id, details, ip_address, user_agent, created_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *;
    `;
    
    const values = [
      auditLog.id,
      auditLog.userId,
      auditLog.action,
      auditLog.resourceType,
      auditLog.resourceId,
      auditLog.details ? JSON.stringify(auditLog.details) : null,
      auditLog.ipAddress,
      auditLog.userAgent,
      auditLog.createdAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToAuditLog(result.rows[0]);
  }

  async findById(id: string): Promise<AuditLog | null> {
    const query = 'SELECT * FROM audit_logs WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToAuditLog(result.rows[0]);
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [userId, limit, offset]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByAction(action: string, limit: number, offset: number): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE action = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [action, limit, offset]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByResourceType(resourceType: string, limit: number, offset: number): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE resource_type = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    const result = await this.dbPool.query(query, [resourceType, limit, offset]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByDateRange(startDate: Date, endDate: Date, limit: number, offset: number): Promise<AuditLog[]> {
    const query = `
      SELECT * FROM audit_logs 
      WHERE created_at >= $1 AND created_at <= $2 
      ORDER BY created_at DESC 
      LIMIT $3 OFFSET $4
    `;
    const result = await this.dbPool.query(query, [startDate, endDate, limit, offset]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async deleteOlderThan(cutoffDate: Date): Promise<number> {
    const query = 'DELETE FROM audit_logs WHERE created_at < $1';
    const result = await this.dbPool.query(query, [cutoffDate]);
    
    return result.rowCount || 0;
  }

  async count(): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM audit_logs';
    const result = await this.dbPool.query(query);
    
    return parseInt(result.rows[0].count);
  }

  private mapRowToAuditLog(row: any): AuditLog {
    return {
      id: row.id,
      userId: row.user_id,
      action: row.action,
      resourceType: row.resource_type,
      resourceId: row.resource_id,
      details: row.details ? JSON.parse(row.details) : undefined,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      createdAt: row.created_at
    };
  }
}