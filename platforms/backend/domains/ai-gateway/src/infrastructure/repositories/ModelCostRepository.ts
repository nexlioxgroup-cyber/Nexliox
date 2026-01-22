import { Pool } from "pg";
import { ModelCost } from "../../domain/models/ModelCost";
import { ModelCostRepository as IModelCostRepository } from "../../domain/repositories/ModelCostRepository";
import { getConfig } from "../../bootstrap/config";

export class ModelCostRepositoryImpl implements IModelCostRepository {
  private pool: Pool;

  constructor() {
    const config = getConfig();
    this.pool = new Pool({
      host: config.postgresHost,
      port: config.postgresPort,
      database: config.postgresDatabase,
      user: config.postgresUser,
      password: config.postgresPassword,
    });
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
  }

  async findById(id: string): Promise<ModelCost | null> {
    const query = "SELECT * FROM model_costs WHERE id = $1";
    const values = [id];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async findByModelId(modelId: string): Promise<ModelCost | null> {
    const query =
      "SELECT * FROM model_costs WHERE model_id = $1 ORDER BY created_at DESC LIMIT 1";
    const values = [modelId];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }

  async findByProviderAndModel(
    provider: string,
    model: string,
  ): Promise<ModelCost[]> {
    // In a real implementation, we would join with model_versions table
    const query =
      "SELECT * FROM model_costs WHERE model_id LIKE $1 ORDER BY created_at DESC";
    const values = [`${provider}%${model}`];
    const result = await this.pool.query(query, values);
    return result.rows;
  }

  async findAll(): Promise<ModelCost[]> {
    const query = "SELECT * FROM model_costs ORDER BY created_at DESC";
    const result = await this.pool.query(query);
    return result.rows;
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM model_costs WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
  }

  async updateCost(
    id: string,
    inputCost: number,
    outputCost: number,
  ): Promise<void> {
    // In a real implementation, we would have separate input and output cost fields
    const totalCost = inputCost + outputCost;
    const query = `
      UPDATE model_costs
      SET cost_usd = $1, updated_at = NOW()
      WHERE id = $2
    `;

    const values = [totalCost, id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
