import { Pool } from "pg";
import { EmbeddingCache } from "../../domain/models/EmbeddingCache";
import { EmbeddingCacheRepository } from "../../domain/repositories/EmbeddingCacheRepository";
import { getConfig } from "../../bootstrap/config";

export class EmbeddingCacheRepositoryImpl implements EmbeddingCacheRepository {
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

  async save(cache: EmbeddingCache): Promise<void> {
    const query = `
      INSERT INTO embedding_cache (id, input_hash, vector_ref, created_at, ttl)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (id) DO UPDATE SET
        vector_ref = EXCLUDED.vector_ref,
        ttl = EXCLUDED.ttl,
        created_at = EXCLUDED.created_at
    `;

    const values = [
      cache.id,
      cache.inputHash,
      cache.vectorRef,
      cache.createdAt,
      cache.ttl,
    ];

    await this.pool.query(query, values);
  }

  async findByText(text: string): Promise<EmbeddingCache | null> {
    const query =
      "SELECT * FROM embedding_cache WHERE input_hash = $1 AND ttl > NOW()";
    const values = [text];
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
    const query = "DELETE FROM embedding_cache WHERE vector_ref = $1";
    const values = [vectorRef];
    await this.pool.query(query, values);
  }

  async deleteExpired(): Promise<number> {
    const query = "DELETE FROM embedding_cache WHERE ttl <= NOW()";
    const result = await this.pool.query(query);
    return result.rowCount ? result.rowCount : 0;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
