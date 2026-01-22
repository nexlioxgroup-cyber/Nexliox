import { Pool } from "pg";
import { ModelCost } from "../../domain/models/ModelCost";
import { ModelCostRepository } from "../../domain/repositories/ModelCostRepository";
import DatabaseConnection from "../../infrastructure/db/DatabaseConnection";
import CacheService from "../../infrastructure/cache/CacheService";

export class ModelCostRepositoryImpl implements ModelCostRepository {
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

  async save(cost: ModelCost): Promise<void> {
    const query = `
      INSERT INTO model_costs (id, model_id, usage_count, cost_usd, period, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        usage_count = EXCLUDED.usage_count,
        cost_usd = EXCLUDED.cost_usd,
        updated_at = EXCLUDED.updated_at
    `;

    const values = [
      cost.id,
      cost.modelId,
      cost.usageCount,
      cost.costUsd,
      cost.period,
      cost.createdAt,
      cost.updatedAt,
    ];

    await this.pool.query(query, values);
    
    // Invalidate cache when saving
    const cacheKey = `modelcost:${cost.modelId}`;
    await this.cacheService.delete(cacheKey);
  }

  async findByModelId(modelId: string): Promise<ModelCost | null> {
    // Try to get from cache first
    const cacheKey = `modelcost:${modelId}`;
    const cachedCost = await this.cacheService.get<ModelCost>(cacheKey);
    if (cachedCost) {
      return cachedCost;
    }

    const query =
      "SELECT * FROM model_costs WHERE model_id = $1 ORDER BY period DESC LIMIT 1";
    const values = [modelId];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    const cost = {
      id: row.id,
      modelId: row.model_id,
      usageCount: row.usage_count,
      costUsd: row.cost_usd,
      period: row.period,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    // Cache the result for 5 minutes
    await this.cacheService.set(cacheKey, cost, 300);
    
    return cost;
  }

  async findByProviderAndModel(
    provider: string,
    model: string,
  ): Promise<ModelCost[]> {
    // In this implementation, we assume modelId combines provider and model name
    const modelId = `${provider}-${model}`;
    const query =
      "SELECT * FROM model_costs WHERE model_id = $1 ORDER BY period DESC";
    const values = [modelId];
    const result = await this.pool.query(query, values);
    return result.rows.map((row) => ({
      id: row.id,
      modelId: row.model_id,
      usageCount: row.usage_count,
      costUsd: row.cost_usd,
      period: row.period,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async findAll(): Promise<ModelCost[]> {
    const query = "SELECT * FROM model_costs ORDER BY period DESC, model_id";
    const result = await this.pool.query(query);
    return result.rows.map((row) => ({
      id: row.id,
      modelId: row.model_id,
      usageCount: row.usage_count,
      costUsd: row.cost_usd,
      period: row.period,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async deleteById(id: string): Promise<void> {
    // First get the modelId to invalidate cache
    const selectQuery = "SELECT model_id FROM model_costs WHERE id = $1";
    const selectResult = await this.pool.query(selectQuery, [id]);
    
    const query = "DELETE FROM model_costs WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
    
    // Invalidate cache when deleting
    if (selectResult.rows.length > 0) {
      const cacheKey = `modelcost:${selectResult.rows[0].model_id}`;
      await this.cacheService.delete(cacheKey);
    }
  }

  async updateCost(
    id: string,
    inputCost: number,
    outputCost: number,
  ): Promise<void> {
    // For simplicity, we're combining input and output costs into a single cost value
    // In a real implementation, you might track these separately
    const totalCost = inputCost + outputCost;
    const query =
      "UPDATE model_costs SET cost_usd = cost_usd + $1, usage_count = usage_count + 1, updated_at = NOW() WHERE id = $2";
    const values = [totalCost, id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    // Shared pool is managed centrally, no need to close here
  }
}