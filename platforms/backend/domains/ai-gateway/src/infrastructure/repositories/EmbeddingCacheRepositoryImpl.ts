import { Pool } from "pg";
import { EmbeddingCache } from "../../domain/models/EmbeddingCache";
import { EmbeddingCacheRepository as IEmbeddingCacheRepository } from "../../domain/repositories/EmbeddingCacheRepository";
import DatabaseConnection from "../../infrastructure/db/DatabaseConnection";
import CacheService from "../../infrastructure/cache/CacheService";

export class EmbeddingCacheRepositoryImpl implements IEmbeddingCacheRepository {
  private pool: Pool;
  private cacheService: CacheService;

  constructor() {
    const dbConnection = DatabaseConnection.getInstance();
    this.pool = dbConnection.getPool();
    this.cacheService = CacheService.getInstance();
  }

  async save(cache: EmbeddingCache): Promise<void> {
    const query = `
      INSERT INTO embedding_cache (id, input_hash, vector_ref, created_at, ttl)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (input_hash) DO UPDATE SET
        vector_ref = EXCLUDED.vector_ref,
        created_at = EXCLUDED.created_at,
        ttl = EXCLUDED.ttl
    `;

    const values = [
      cache.id,
      cache.inputHash,
      cache.vectorRef,
      cache.createdAt,
      cache.ttl,
    ];

    await this.pool.query(query, values);
    
    // Invalidate cache when saving
    const cacheKey = `embedding:${cache.inputHash}`;
    await this.cacheService.delete(cacheKey);
  }

  async findByText(text: string): Promise<EmbeddingCache | null> {
    // In a real implementation, we would hash the text to get inputHash
    const inputHash = text.substring(0, 32); // Simplified implementation
    
    // Try to get from cache first
    const cacheKey = `embedding:${inputHash}`;
    const cachedCache = await this.cacheService.get<EmbeddingCache>(cacheKey);
    if (cachedCache) {
      return cachedCache;
    }

    const query =
      "SELECT * FROM embedding_cache WHERE input_hash = $1 AND ttl > NOW()";
    const values = [inputHash];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const cache = {
      id: row.id,
      inputHash: row.input_hash,
      vectorRef: row.vector_ref,
      createdAt: row.created_at,
      ttl: row.ttl,
    };
    
    // Cache the result for 10 minutes (longer TTL for embeddings)
    await this.cacheService.set(cacheKey, cache, 600);
    
    return cache;
  }

  async findByVectorRef(vectorRef: string): Promise<EmbeddingCache | null> {
    const query =
      "SELECT * FROM embedding_cache WHERE vector_ref = $1 AND ttl > NOW()";
    const values = [vectorRef];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      inputHash: row.input_hash,
      vectorRef: row.vector_ref,
      createdAt: row.created_at,
      ttl: row.ttl,
    };
  }

  async deleteByVectorRef(vectorRef: string): Promise<void> {
    // First get the inputHash to invalidate cache
    const selectQuery = "SELECT input_hash FROM embedding_cache WHERE vector_ref = $1";
    const selectResult = await this.pool.query(selectQuery, [vectorRef]);
    
    const query = "DELETE FROM embedding_cache WHERE vector_ref = $1";
    const values = [vectorRef];
    await this.pool.query(query, values);
    
    // Invalidate cache when deleting
    if (selectResult.rows.length > 0) {
      const cacheKey = `embedding:${selectResult.rows[0].input_hash}`;
      await this.cacheService.delete(cacheKey);
    }
  }

  async deleteExpired(): Promise<number> {
    const query = "DELETE FROM embedding_cache WHERE ttl <= NOW()";
    const result = await this.pool.query(query);
    return result.rowCount ? result.rowCount : 0;
  }

  async close(): Promise<void> {
    // Shared pool is managed centrally, no need to close here
  }
}
