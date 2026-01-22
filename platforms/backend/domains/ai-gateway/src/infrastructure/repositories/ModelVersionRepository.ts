import { Pool } from "pg";
import { ModelVersionEntity } from "../../domain/models/ModelVersion";
import { ModelVersionRepository as IModelVersionRepository } from "../../domain/repositories/ModelVersionRepository";
import { getConfig } from "../../bootstrap/config";

export class ModelVersionRepositoryImpl implements IModelVersionRepository {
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

  async save(model: ModelVersionEntity): Promise<void> {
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
  }

  async findById(id: string): Promise<ModelVersionEntity | null> {
    const query = "SELECT * FROM model_versions WHERE id = $1";
    const values = [id];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return new ModelVersionEntity(
      row.id,
      row.provider,
      row.model_name,
      row.version,
      row.drift_score,
      row.error_count,
      row.total_count,
      row.is_enabled,
      row.last_checked,
      row.created_at,
      row.updated_at,
    );
  }

  async findByNameAndVersion(
    name: string,
    version: string,
  ): Promise<ModelVersionEntity | null> {
    const query =
      "SELECT * FROM model_versions WHERE model_name = $1 AND version = $2";
    const values = [name, version];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return new ModelVersionEntity(
      row.id,
      row.provider,
      row.model_name,
      row.version,
      row.drift_score,
      row.error_count,
      row.total_count,
      row.is_enabled,
      row.last_checked,
      row.created_at,
      row.updated_at,
    );
  }

  async findAll(): Promise<ModelVersionEntity[]> {
    const query = "SELECT * FROM model_versions ORDER BY created_at DESC";
    const result = await this.pool.query(query);

    return result.rows.map(
      (row) =>
        new ModelVersionEntity(
          row.id,
          row.provider,
          row.model_name,
          row.version,
          row.drift_score,
          row.error_count,
          row.total_count,
          row.is_enabled,
          row.last_checked,
          row.created_at,
          row.updated_at,
        ),
    );
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM model_versions WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
  }

  async updateDriftScore(id: string, driftScore: number): Promise<void> {
    const query = `
      UPDATE model_versions
      SET drift_score = $1, last_checked = NOW(), updated_at = NOW()
      WHERE id = $2
    `;

    const values = [driftScore, id];
    await this.pool.query(query, values);
  }

  async recordSuccess(id: string): Promise<void> {
    const query = `
      UPDATE model_versions
      SET total_count = total_count + 1, updated_at = NOW()
      WHERE id = $1
    `;

    const values = [id];
    await this.pool.query(query, values);
  }

  async recordError(id: string): Promise<void> {
    const query = `
      UPDATE model_versions
      SET error_count = error_count + 1, total_count = total_count + 1, updated_at = NOW()
      WHERE id = $1
    `;

    const values = [id];
    await this.pool.query(query, values);
  }

  async updateEnabledStatus(id: string, isEnabled: boolean): Promise<void> {
    const query = `
      UPDATE model_versions
      SET is_enabled = $1, updated_at = NOW()
      WHERE id = $2
    `;

    const values = [isEnabled, id];
    await this.pool.query(query, values);
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
