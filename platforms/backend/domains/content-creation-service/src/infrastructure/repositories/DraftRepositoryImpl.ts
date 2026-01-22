import { Draft } from "../../domain/models/Draft";
import { DraftRepository } from "../../domain/repositories/DraftRepository";
import { pool } from "../database/connection";
import { v4 as uuidv4 } from "uuid";

interface DraftRow {
  id: string;
  user_id: string;
  spec: Record<string, any>;
  version: number;
  created_at: Date;
  updated_at: Date;
  expires_at: Date;
}

export class DraftRepositoryImpl implements DraftRepository {
  async create(
    draft: Omit<Draft, "id" | "createdAt" | "updatedAt">,
  ): Promise<Draft> {
    const id = uuidv4();
    const createdAt = new Date();
    const updatedAt = new Date();

    const query = `
      INSERT INTO drafts (id, user_id, spec, version, created_at, updated_at, expires_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;

    const values = [
      id,
      draft.userId,
      JSON.stringify(draft.spec),
      draft.version,
      createdAt,
      updatedAt,
      draft.expiresAt,
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      userId: row.user_id,
      spec: row.spec,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      expiresAt: row.expires_at,
    };
  }

  async findById(id: string): Promise<Draft | null> {
    const query = "SELECT * FROM drafts WHERE id = $1";
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      spec: row.spec,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      expiresAt: row.expires_at,
    };
  }

  async findByUserId(userId: string): Promise<Draft[]> {
    const query =
      "SELECT * FROM drafts WHERE user_id = $1 ORDER BY created_at DESC";
    const result = await pool.query(query, [userId]);

    return result.rows.map((row: DraftRow) => ({
      id: row.id,
      userId: row.user_id,
      spec: row.spec,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      expiresAt: row.expires_at,
    }));
  }

  async update(
    id: string,
    updates: Partial<Omit<Draft, "id" | "createdAt" | "userId">>,
  ): Promise<Draft> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.spec !== undefined) {
      fields.push(`spec = $${index}`);
      values.push(JSON.stringify(updates.spec));
      index++;
    }

    if (updates.version !== undefined) {
      fields.push(`version = $${index}`);
      values.push(updates.version);
      index++;
    }

    fields.push(`updated_at = $${index}`);
    values.push(new Date());
    index++;

    values.push(id);

    const query = `
      UPDATE drafts 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new Error("Draft not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      spec: row.spec,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      expiresAt: row.expires_at,
    };
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM drafts WHERE id = $1";
    const result = await pool.query(query, [id]);

    return (result.rowCount || 0) > 0;
  }

  async deleteExpired(): Promise<number> {
    const query = "DELETE FROM drafts WHERE expires_at < NOW()";
    const result = await pool.query(query);

    return result.rowCount || 0;
  }
}
