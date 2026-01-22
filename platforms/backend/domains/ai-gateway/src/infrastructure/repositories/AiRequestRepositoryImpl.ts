import { Pool } from "pg";
import { AiRequest } from "../../domain/models/AiRequest";
import { AiRequestRepository as IAiRequestRepository } from "../../domain/repositories/AiRequestRepository";
import DatabaseConnection from "../../infrastructure/db/DatabaseConnection";
import CacheService from "../../infrastructure/cache/CacheService";

export class AiRequestRepositoryImpl implements IAiRequestRepository {
  private pool: Pool;
  private cacheService: CacheService;

  constructor(pool?: Pool, cacheService?: CacheService) {
    if (pool && cacheService) {
      // Use injected dependencies for testing
      this.pool = pool;
      this.cacheService = cacheService;
    } else {
      // Use real dependencies for production
      const dbConnection = DatabaseConnection.getInstance();
      this.pool = dbConnection.getPool();
      this.cacheService = CacheService.getInstance();
    }
  }

  async save(request: AiRequest): Promise<void> {
    const query = `
      INSERT INTO ai_requests (id, user_id, service, model_id, latency_class, input_hash, status, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;

    const values = [
      request.id,
      request.userId,
      request.service,
      request.modelId,
      request.latencyClass,
      request.inputHash,
      request.status,
      request.createdAt,
      request.updatedAt,
    ];

    await this.pool.query(query, values);
    
    // Invalidate cache when saving
    const cacheKey = `airequest:${request.id}`;
    await this.cacheService.delete(cacheKey);
  }

  async findById(id: string): Promise<AiRequest | null> {
    // Try to get from cache first
    const cacheKey = `airequest:${id}`;
    const cachedRequest = await this.cacheService.get<AiRequest>(cacheKey);
    if (cachedRequest) {
      return cachedRequest;
    }

    const query = "SELECT * FROM ai_requests WHERE id = $1";
    const values = [id];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const request = {
      id: row.id,
      userId: row.user_id,
      service: row.service,
      modelId: row.model_id,
      latencyClass: row.latency_class,
      inputHash: row.input_hash,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    // Cache the result for 1 minute (shorter TTL for requests)
    await this.cacheService.set(cacheKey, request, 60);
    
    return request;
  }

  async findByInputHash(inputHash: string): Promise<AiRequest | null> {
    // Try to get from cache first
    const cacheKey = `airequest:hash:${inputHash}`;
    const cachedRequest = await this.cacheService.get<AiRequest>(cacheKey);
    if (cachedRequest) {
      return cachedRequest;
    }

    const query =
      "SELECT * FROM ai_requests WHERE input_hash = $1 ORDER BY created_at DESC LIMIT 1";
    const values = [inputHash];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const request = {
      id: row.id,
      userId: row.user_id,
      service: row.service,
      modelId: row.model_id,
      latencyClass: row.latency_class,
      inputHash: row.input_hash,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    // Cache the result for 1 minute (shorter TTL for requests)
    await this.cacheService.set(cacheKey, request, 60);
    
    return request;
  }

  async findByServiceAndModel(
    service: string,
    modelId: string,
  ): Promise<AiRequest[]> {
    const query =
      "SELECT * FROM ai_requests WHERE service = $1 AND model_id = $2 ORDER BY created_at DESC LIMIT 100";
    const values = [service, modelId];
    const result = await this.pool.query(query, values);
    return result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      service: row.service,
      modelId: row.model_id,
      latencyClass: row.latency_class,
      inputHash: row.input_hash,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM ai_requests WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when deleting
    const cacheKey = `airequest:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async findByUserId(userId: string): Promise<AiRequest[]> {
    const query =
      "SELECT * FROM ai_requests WHERE user_id = $1 ORDER BY created_at DESC";
    const values = [userId];
    const result = await this.pool.query(query, values);
    return result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      service: row.service,
      modelId: row.model_id,
      latencyClass: row.latency_class,
      inputHash: row.input_hash,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async findAllByStatus(status: string): Promise<AiRequest[]> {
    const query =
      "SELECT * FROM ai_requests WHERE status = $1 ORDER BY created_at DESC";
    const values = [status];
    const result = await this.pool.query(query, values);
    return result.rows.map((row) => ({
      id: row.id,
      userId: row.user_id,
      service: row.service,
      modelId: row.model_id,
      latencyClass: row.latency_class,
      inputHash: row.input_hash,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async close(): Promise<void> {
    // Shared pool is managed centrally, no need to close here
  }
}