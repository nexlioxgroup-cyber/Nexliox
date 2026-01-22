import { Pool } from "pg";
import { DsrDeletionRequest } from "../../domain/models/DsrDeletionRequest";
import { DsrDeletionRequestRepository } from "../../domain/repositories/DsrDeletionRequestRepository";
import DatabaseConnection from "../../infrastructure/db/DatabaseConnection";
import CacheService from "../../infrastructure/cache/CacheService";

export class DsrDeletionRequestRepositoryImpl implements DsrDeletionRequestRepository {
  private pool: Pool;
  private cacheService: CacheService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.pool = dbConnection.getPool();
    this.cacheService = CacheService.getInstance();
  }

  async save(request: DsrDeletionRequest): Promise<void> {
    const query = `
      INSERT INTO dsr_deletion_requests (id, user_id, status, deleted_data, created_at, completed_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        deleted_data = EXCLUDED.deleted_data,
        completed_at = EXCLUDED.completed_at
    `;

    const values = [
      request.id,
      request.userId,
      request.status,
      JSON.stringify(request.deletedData),
      request.createdAt,
      request.completedAt,
    ];

    await this.pool.query(query, values);
    
    // Invalidate cache when saving
    const cacheKey = `dsrdeletion:${request.id}`;
    await this.cacheService.delete(cacheKey);
  }

  async findById(id: string): Promise<DsrDeletionRequest | null> {
    // Try to get from cache first
    const cacheKey = `dsrdeletion:${id}`;
    const cachedRequest = await this.cacheService.get<DsrDeletionRequest>(cacheKey);
    if (cachedRequest) {
      return cachedRequest;
    }

    const query = "SELECT * FROM dsr_deletion_requests WHERE id = $1";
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

  async findByUserId(userId: string): Promise<DsrDeletionRequest[]> {
    const query =
      "SELECT * FROM dsr_deletion_requests WHERE user_id = $1 ORDER BY created_at DESC";
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findByStatus(status: string): Promise<DsrDeletionRequest[]> {
    const query =
      "SELECT * FROM dsr_deletion_requests WHERE status = $1 ORDER BY created_at DESC";
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM dsr_deletion_requests WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when deleting
    const cacheKey = `dsrdeletion:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async close(): Promise<void> {
    // Shared pool is managed centrally, no need to close here
  }
}
