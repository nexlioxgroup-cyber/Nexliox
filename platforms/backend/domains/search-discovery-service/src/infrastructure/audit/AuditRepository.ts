import { Pool } from 'pg';
import { AuditLog, AuditLogFilter } from './AuditLog';
import { v4 as uuidv4 } from 'uuid';

export class AuditRepository {
  private pool: Pool;

  constructor(pool: Pool) {
    this.pool = pool;
  }

  /**
   * Save an audit log to the database
   * @param auditLog The audit log to save
   */
  async save(auditLog: Omit<AuditLog, 'id' | 'timestamp'>): Promise<AuditLog> {
    const id = uuidv4();
    const timestamp = new Date();
    
    const query = `
      INSERT INTO audit_logs (
        id, timestamp, user_id, tenant_id, service, action, 
        resource_type, resource_id, ip_address, user_agent, metadata, severity
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    
    const values = [
      id,
      timestamp,
      auditLog.userId,
      auditLog.tenantId,
      auditLog.service,
      auditLog.action,
      auditLog.resourceType,
      auditLog.resourceId,
      auditLog.ipAddress,
      auditLog.userAgent,
      auditLog.metadata ? JSON.stringify(auditLog.metadata) : null,
      auditLog.severity
    ];
    
    const result = await this.pool.query(query, values);
    return result.rows[0];
  }

  /**
   * Find audit logs based on filter criteria
   * @param filter Filter criteria
   * @returns Array of audit logs
   */
  async find(filter: AuditLogFilter): Promise<AuditLog[]> {
    let query = 'SELECT * FROM audit_logs WHERE 1=1';
    const values: any[] = [];
    let paramCount = 0;
    
    if (filter.userId) {
      paramCount++;
      query += ` AND user_id = $${paramCount}`;
      values.push(filter.userId);
    }
    
    if (filter.action) {
      paramCount++;
      query += ` AND action = $${paramCount}`;
      values.push(filter.action);
    }
    
    if (filter.resourceType) {
      paramCount++;
      query += ` AND resource_type = $${paramCount}`;
      values.push(filter.resourceType);
    }
    
    if (filter.service) {
      paramCount++;
      query += ` AND service = $${paramCount}`;
      values.push(filter.service);
    }
    
    if (filter.startDate) {
      paramCount++;
      query += ` AND timestamp >= $${paramCount}`;
      values.push(filter.startDate);
    }
    
    if (filter.endDate) {
      paramCount++;
      query += ` AND timestamp <= $${paramCount}`;
      values.push(filter.endDate);
    }
    
    query += ' ORDER BY timestamp DESC';
    
    if (filter.limit) {
      paramCount++;
      query += ` LIMIT $${paramCount}`;
      values.push(filter.limit);
    }
    
    if (filter.offset) {
      paramCount++;
      query += ` OFFSET $${paramCount}`;
      values.push(filter.offset);
    }
    
    const result = await this.pool.query(query, values);
    return result.rows.map(row => ({
      ...row,
      metadata: row.metadata ? JSON.parse(row.metadata) : null,
      timestamp: new Date(row.timestamp)
    }));
  }

  /**
   * Delete audit logs older than the specified date
   * @param olderThan Date threshold for deletion
   * @returns Number of deleted records
   */
  async deleteOlderThan(olderThan: Date): Promise<number> {
    const query = 'DELETE FROM audit_logs WHERE timestamp < $1';
    const values = [olderThan];
    
    const result = await this.pool.query(query, values);
    return result.rowCount || 0; // Handle null case
  }

  /**
   * Get count of audit logs
   * @returns Total count of audit logs
   */
  async getCount(): Promise<number> {
    const query = 'SELECT COUNT(*) as count FROM audit_logs';
    const result = await this.pool.query(query);
    return parseInt(result.rows[0].count, 10);
  }
}