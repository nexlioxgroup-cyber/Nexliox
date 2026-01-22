import { Pool } from "pg";
import { AuditLogRepository } from "../../domain/repositories/AuditLogRepository";
import { AuditLog } from "../../domain/models/AuditLog";

export class AuditLogRepositoryImpl implements AuditLogRepository {
  constructor(private dbPool: Pool) {}

  async save(log: AuditLog): Promise<void> {
    const query = `
      INSERT INTO audit_logs (id, action, resource_type, user_id, resource_id, details, ip_address, user_agent, created_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    `;

    const values = [
      log.id,
      log.action,
      log.resourceType,
      log.userId,
      log.resourceId,
      log.details ? JSON.stringify(log.details) : null,
      log.ipAddress,
      log.userAgent,
      log.createdAt,
    ];

    await this.dbPool.query(query, values);
  }

  async findById(id: string): Promise<AuditLog | null> {
    const query = "SELECT * FROM audit_logs WHERE id = $1";
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0
      ? this.mapRowToAuditLog(result.rows[0])
      : null;
  }

  async findByUserId(userId: string): Promise<AuditLog[]> {
    const query =
      "SELECT * FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [userId]);
    return result.rows.map((row) => this.mapRowToAuditLog(row));
  }

  async findByAction(action: string): Promise<AuditLog[]> {
    const query =
      "SELECT * FROM audit_logs WHERE action = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [action]);
    return result.rows.map((row) => this.mapRowToAuditLog(row));
  }

  async findByResourceType(resourceType: string): Promise<AuditLog[]> {
    const query =
      "SELECT * FROM audit_logs WHERE resource_type = $1 ORDER BY created_at DESC";
    const result = await this.dbPool.query(query, [resourceType]);
    return result.rows.map((row) => this.mapRowToAuditLog(row));
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM audit_logs WHERE id = $1";
    await this.dbPool.query(query, [id]);
  }

  async deleteOlderThan(date: Date): Promise<number> {
    const query = "DELETE FROM audit_logs WHERE created_at < $1 RETURNING id";
    const result = await this.dbPool.query(query, [date]);
    return result.rows.length;
  }

  private mapRowToAuditLog(row: any): AuditLog {
    return {
      id: row.id,
      action: row.action,
      resourceType: row.resource_type,
      userId: row.user_id,
      resourceId: row.resource_id,
      details: row.details ? JSON.parse(row.details) : null,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      createdAt: row.created_at,
    };
  }
}
