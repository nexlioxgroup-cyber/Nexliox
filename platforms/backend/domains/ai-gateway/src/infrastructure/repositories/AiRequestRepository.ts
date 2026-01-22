import { Pool } from "pg";
import { AiRequestEntity } from "../../domain/models/AiRequest";
import { AiRequestRepository as IAiRequestRepository } from "../../domain/repositories/AiRequestRepository";
import { getConfig } from "../../bootstrap/config";

export class AiRequestRepositoryImpl implements IAiRequestRepository {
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

  async save(request: AiRequestEntity): Promise<void> {
    const query = `
      INSERT INTO ai_requests (id, service, model_id, latency_class, input_hash, status, user_id, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO UPDATE SET
        status = EXCLUDED.status,
        updated_at = EXCLUDED.updated_at
    `;

    const values = [
      request.id,
      request.service,
      request.modelId,
      request.latencyClass,
      request.inputHash,
      request.status,
      request.userId,
      request.createdAt,
      request.updatedAt,
    ];

    await this.pool.query(query, values);
  }

  async findById(id: string): Promise<AiRequestEntity | null> {
    const query = "SELECT * FROM ai_requests WHERE id = $1";
    const values = [id];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return new AiRequestEntity(
      row.id,
      row.service,
      row.model_id,
      row.latency_class,
      row.input_hash,
      row.status,
      row.user_id,
      row.created_at,
      row.updated_at,
    );
  }

  async findByInputHash(inputHash: string): Promise<AiRequestEntity | null> {
    const query =
      "SELECT * FROM ai_requests WHERE input_hash = $1 ORDER BY created_at DESC LIMIT 1";
    const values = [inputHash];
    const result = await this.pool.query(query, values);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return new AiRequestEntity(
      row.id,
      row.service,
      row.model_id,
      row.latency_class,
      row.input_hash,
      row.status,
      row.user_id,
      row.created_at,
      row.updated_at,
    );
  }

  async findByServiceAndModel(
    service: string,
    modelId: string,
  ): Promise<AiRequestEntity[]> {
    const query =
      "SELECT * FROM ai_requests WHERE service = $1 AND model_id = $2 ORDER BY created_at DESC LIMIT 100";
    const values = [service, modelId];
    const result = await this.pool.query(query, values);

    return result.rows.map(
      (row) =>
        new AiRequestEntity(
          row.id,
          row.service,
          row.model_id,
          row.latency_class,
          row.input_hash,
          row.status,
          row.user_id,
          row.created_at,
          row.updated_at,
        ),
    );
  }

  async findByUserId(userId: string): Promise<AiRequestEntity[]> {
    const query =
      "SELECT * FROM ai_requests WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100";
    const values = [userId];
    const result = await this.pool.query(query, values);

    return result.rows.map(
      (row) =>
        new AiRequestEntity(
          row.id,
          row.service,
          row.model_id,
          row.latency_class,
          row.input_hash,
          row.status,
          row.user_id,
          row.created_at,
          row.updated_at,
        ),
    );
  }

  async deleteById(id: string): Promise<void> {
    const query = "DELETE FROM ai_requests WHERE id = $1";
    const values = [id];
    await this.pool.query(query, values);
  }

  async findAllByStatus(status: string): Promise<AiRequestEntity[]> {
    const query =
      "SELECT * FROM ai_requests WHERE status = $1 ORDER BY created_at DESC";
    const values = [status];
    const result = await this.pool.query(query, values);

    return result.rows.map(
      (row) =>
        new AiRequestEntity(
          row.id,
          row.service,
          row.model_id,
          row.latency_class,
          row.input_hash,
          row.status,
          row.user_id,
          row.created_at,
          row.updated_at,
        ),
    );
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
