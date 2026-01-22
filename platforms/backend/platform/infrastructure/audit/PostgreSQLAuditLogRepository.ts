import { Pool, QueryResult } from 'pg';
import { AuditLogRepository } from './AuditLogRepository';
import { AuditLog } from './AuditLog';

export class PostgreSQLAuditLogRepository implements AuditLogRepository {
  private dbPool: Pool;

  constructor(dbPool: Pool) {
    this.dbPool = dbPool;
  }

  async save(log: AuditLog): Promise<void> {
    const query = `
      INSERT INTO audit_logs (
        id, user_id, action, resource_type, resource_id, details, 
        ip_address, user_agent, service, severity, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    `;
    
    const values = [
      log.id,
      log.userId,
      log.action,
      log.resourceType,
      log.resourceId,
      log.details ? JSON.stringify(log.details) : null,
      log.ipAddress,
      log.userAgent,
      log.service,
      log.severity,
      log.createdAt
    ];
    
    await this.dbPool.query(query, values);
  }

  async findById(id: string): Promise<AuditLog | null> {
    const query = 'SELECT * FROM audit_logs WHERE id = $1';
    const result: QueryResult = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToAuditLog(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.dbPool.query(query, [userId]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByAction(action: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE action = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.dbPool.query(query, [action]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByResourceType(resourceType: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE resource_type = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.dbPool.query(query, [resourceType]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByService(service: string): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE service = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.dbPool.query(query, [service]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findBySeverity(severity: 'info' | 'warn' | 'error'): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE severity = $1 ORDER BY created_at DESC';
    const result: QueryResult = await this.dbPool.query(query, [severity]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async findByDateRange(startDate: Date, endDate: Date): Promise<AuditLog[]> {
    const query = 'SELECT * FROM audit_logs WHERE created_at BETWEEN $1 AND $2 ORDER BY created_at DESC';
    const result: QueryResult = await this.dbPool.query(query, [startDate, endDate]);
    
    return result.rows.map(row => this.mapRowToAuditLog(row));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM audit_logs WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async deleteOlderThan(date: Date): Promise<number> {
    const query = 'DELETE FROM audit_logs WHERE created_at < $1';
    const result: QueryResult = await this.dbPool.query(query, [date]);
    
    return result.rowCount || 0;
  }

  async deleteByService(service: string): Promise<number> {
    const query = 'DELETE FROM audit_logs WHERE service = $1';
    const result: QueryResult = await this.dbPool.query(query, [service]);
    
    return result.rowCount || 0;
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
      service: row.service,
      severity: row.severity,
      createdAt: row.created_at
    };
  }
}