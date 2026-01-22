import { Pool } from "pg";
import { DsrExportRequest } from "../../domain/models/DsrExportRequest";
import { DsrExportRequestRepository } from "../../domain/repositories/DsrExportRequestRepository";
import DatabaseConnection from "../../infrastructure/db/DatabaseConnection";
import CacheService from "../../infrastructure/cache/CacheService";

export class DsrExportRequestRepositoryImpl implements DsrExportRequestRepository {
  private pool: Pool;
  private cacheService: CacheService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.pool = dbConnection.getPool();
    this.cacheService = CacheService.getInstance();
  }

  async save(request: DsrExportRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_export_requests (id, user_id, status, file_path, created_at, completed_at, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        file_path = EXCLUDED.file_path,
        completed_at = EXCLUDED.completed_at,
        expires_at = EXCLUDED.expires_at
    `;

    const values = [
      request.id,
      request.userId,
      request.status,
      request.filePath,
      request.createdAt,
      request.completedAt,
      request.expiresAt,
    ];

    await this.pool.query(query, values);
    
    // Invalidate cache when saving
    const cacheKey = `dsrexport:${request.id}`;
    await this.cacheService.delete(cacheKey);
  }

  async findById(id: string): Promise<DsrExportRequest | null> {
    // Try to get from cache first
    const cacheKey = `dsrexport:${id}`;
    const cachedRequest = await this.cacheService.get<DsrExportRequest>(cacheKey);
    if (cachedRequest) {
      return cachedRequest;
    }

    const query = "SELECT * FROM dsr_export_requests WHERE id = $1";
    const values = [id];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const request = result.rows[0];
    
    // Cache the result for 2 minutes
    await this.cacheService.set(cacheKey, request, 120);
    
    return request;
  }

  async findByUserId(userId: string): Promise<DsrExportRequest[]> {
    const query =
      "SELECT * FROM dsr_export_requests WHERE user_id = $1 ORDER BY created_at DESC";
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<DsrExportRequest[]> {
    const query =
      "SELECT * FROM dsr_export_requests WHERE status = $1 ORDER BY created_at DESC";
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM dsr_export_requests WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when deleting
    const cacheKey = `dsrexport:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async deleteExpired(): Promise<number> {
    const query = "DELETE FROM dsr_export_requests WHERE expires_at <= NOW()";
    const result = await this.pool.query(query);
    return result.rowCount ? result.rowCount : 0;
  }

  async close(): Promise<void> {
    // Shared pool is managed centrally, no need to close here
  }
}
