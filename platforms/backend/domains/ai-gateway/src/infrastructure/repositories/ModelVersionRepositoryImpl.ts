import { Pool } from "pg";
import { ModelVersion } from "../../domain/models/ModelVersion";
import { ModelVersionRepository as IModelVersionRepository } from "../../domain/repositories/ModelVersionRepository";
import DatabaseConnection from "../../infrastructure/db/DatabaseConnection";
import CacheService from "../../infrastructure/cache/CacheService";

export class ModelVersionRepositoryImpl implements IModelVersionRepository {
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

  async save(model: ModelVersion): Promise<void> {
    const query = `
      INSERT INTO model_versions (id, provider, model_name, version, drift_score, error_count, total_count, is_enabled, last_checked, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      ON CONFLICT (id) DO UPDATE SET
        drift_score = EXCLUDED.drift_score,
        error_count = EXCLUDED.error_count,
        total_count = EXCLUDED.total_count,
        is_enabled = EXCLUDED.is_enabled,
        last_checked = EXCLUDED.last_checked,
        updated_at = EXCLUDED.updated_at
    `;

    const values = [
      model.id,
      model.provider,
      model.modelName,
      model.version,
      model.driftScore,
      model.errorCount,
      model.totalCount,
      model.isEnabled,
      model.lastChecked,
      model.createdAt,
      model.updatedAt,
    ];

    await this.pool.query(query, values);
    
    // Invalidate cache when saving
    const cacheKey = `model:${model.id}`;
    await this.cacheService.delete(cacheKey);
  }

  async findById(id: string): Promise<ModelVersion | null> {
    // Try to get from cache first
    const cacheKey = `model:${id}`;
    const cachedModel = await this.cacheService.get<ModelVersion>(cacheKey);
    if (cachedModel) {
      return cachedModel;
    }

    const query = "SELECT * FROM model_versions WHERE id = $1";
    const values = [id];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const model = {
      id: row.id,
      provider: row.provider,
      modelName: row.model_name,
      version: row.version,
      driftScore: row.drift_score,
      errorCount: row.error_count || 0,
      totalCount: row.total_count || 0,
      isEnabled: row.is_enabled !== undefined ? row.is_enabled : true,
      lastChecked: row.last_checked,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    // Cache the result for 5 minutes
    await this.cacheService.set(cacheKey, model, 300);
    
    return model;
  }

  async findByNameAndVersion(
    name: string,
    version: string,
  ): Promise<ModelVersion | null> {
    // Try to get from cache first
    const cacheKey = `model:${name}:${version}`;
    const cachedModel = await this.cacheService.get<ModelVersion>(cacheKey);
    if (cachedModel) {
      return cachedModel;
    }

    const query =
      "SELECT * FROM model_versions WHERE model_name = $1 AND version = $2";
    const values = [name, version];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const model = {
      id: row.id,
      provider: row.provider,
      modelName: row.model_name,
      version: row.version,
      driftScore: row.drift_score,
      errorCount: row.error_count || 0,
      totalCount: row.total_count || 0,
      isEnabled: row.is_enabled !== undefined ? row.is_enabled : true,
      lastChecked: row.last_checked,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    // Cache the result for 5 minutes
    await this.cacheService.set(cacheKey, model, 300);
    
    return model;
  }

  async findAll(): Promise<ModelVersion[]> {
    const query = "SELECT * FROM model_versions ORDER BY created_at DESC";
    const result = await this.pool.query(query);

    return result.rows.map((row) => ({
      id: row.id,
      provider: row.provider,
      modelName: row.model_name,
      version: row.version,
      driftScore: row.drift_score,
      errorCount: row.error_count || 0,
      totalCount: row.total_count || 0,
      isEnabled: row.is_enabled !== undefined ? row.is_enabled : true,
      lastChecked: row.last_checked,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM model_versions WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when deleting
    const cacheKey = `model:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async updateDriftScore(id: string, driftScore: number): Promise<void> {
    const query = `
      UPDATE model_versions
      SET drift_score = $1, last_checked = NOW(), updated_at = NOW()
      WHERE id = $2
    `;

    const values = [driftScore, id];
    await this.pool.query(query, values);
    
    // Invalidate cache when updating
    const cacheKey = `model:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async recordSuccess(id: string): Promise<void> {
    const query = `
      UPDATE model_versions
      SET total_count = total_count + 1, updated_at = NOW()
      WHERE id = $1
    `;

    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when updating
    const cacheKey = `model:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async recordError(id: string): Promise<void> {
    const query = `
      UPDATE model_versions
      SET error_count = error_count + 1, total_count = total_count + 1, updated_at = NOW()
      WHERE id = $1
    `;

    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when updating
    const cacheKey = `model:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async updateEnabledStatus(id: string, isEnabled: boolean): Promise<void> {
    const query = `
      UPDATE model_versions
      SET is_enabled = $1, updated_at = NOW()
      WHERE id = $2
    `;

    const values = [isEnabled, id];
    await this.pool.query(query, values);
    
    // Invalidate cache when updating
    const cacheKey = `model:${id}`;
    await this.cacheService.delete(cacheKey);
  }

  async close(): Promise<void> {
    // Shared pool is managed centrally, no need to close here
  }
}