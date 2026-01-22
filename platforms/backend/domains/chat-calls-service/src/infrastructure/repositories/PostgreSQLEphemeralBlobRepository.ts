import { Pool } from "pg";
import { EphemeralBlob } from "../../domain/models/EphemeralBlob";
import { EphemeralBlobRepository } from "../../domain/repositories/EphemeralBlobRepository";

export class PostgreSQLEphemeralBlobRepository implements EphemeralBlobRepository {
  constructor(private dbPool: Pool) {}

  async create(
    blob: Omit<EphemeralBlob, "id" | "createdAt" | "expiresAt">,
  ): Promise<EphemeralBlob> {
    const sql = `
      INSERT INTO ephemeral_blobs (storage_ref, checksum, size, ttl_seconds, expires_at)
      VALUES ($1, $2, $3, $4, NOW() + INTERVAL '1 second' * $4)
      RETURNING *
    `;

    const params = [blob.storageRef, blob.checksum, blob.size, blob.ttlSeconds];

    const result = await this.dbPool.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findById(id: string): Promise<EphemeralBlob | null> {
    const sql = `
      SELECT * FROM ephemeral_blobs
      WHERE id = $1
    `;

    const result = await this.dbPool.query(sql, [id]);
    if (result.rows.length === 0) {
      return null;
    }

    return this.mapToCamelCase(result.rows[0]);
  }

  async findExpiredBlobs(limit: number = 100): Promise<EphemeralBlob[]> {
    const sql = `
      SELECT * FROM ephemeral_blobs
      WHERE expires_at < NOW()
      ORDER BY expires_at ASC
      LIMIT $1
    `;

    const result = await this.dbPool.query(sql, [limit]);
    return this.mapToCamelCase(result.rows);
  }

  async deleteExpiredBlobs(): Promise<number> {
    const sql = `
      DELETE FROM ephemeral_blobs
      WHERE expires_at < NOW()
    `;

    const result = await this.dbPool.query(sql, []);
    return result.rowCount || 0;
  }

  async deleteById(id: string): Promise<void> {
    const sql = `
      DELETE FROM ephemeral_blobs
      WHERE id = $1
    `;

    await this.dbPool.query(sql, [id]);
  }

  private mapToCamelCase(row: any): any {
    if (!row) return null;

    const camelCaseRow: any = {};
    for (const key in row) {
      if (row.hasOwnProperty(key)) {
        const camelCaseKey = key.replace(/_([a-z])/g, (g) =>
          g[1].toUpperCase(),
        );
        camelCaseRow[camelCaseKey] = row[key];
      }
    }
    return camelCaseRow;
  }
}
