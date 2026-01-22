import { Template } from "../../domain/models/Draft";
import { TemplateRepository } from "../../domain/repositories/TemplateRepository";
import { pool } from "../database/connection";
import { v4 as uuidv4 } from "uuid";

interface TemplateRow {
  id: string;
  owner_id: string;
  public: boolean;
  usage_count: number;
  metadata: Record<string, any> | null;
  created_at: Date;
}

export class TemplateRepositoryImpl implements TemplateRepository {
  async create(
    template: Omit<Template, "id" | "createdAt" | "usageCount">,
  ): Promise<Template> {
    const id = uuidv4();
    const createdAt = new Date();

    const query = `
      INSERT INTO templates (id, owner_id, public, usage_count, metadata, created_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      id,
      template.ownerId,
      template.public || false,
      0, // usage_count starts at 0
      template.metadata ? JSON.stringify(template.metadata) : null,
      createdAt,
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      ownerId: row.owner_id,
      public: row.public,
      usageCount: row.usage_count,
      metadata: row.metadata,
      createdAt: row.created_at,
    };
  }

  async findById(id: string): Promise<Template | null> {
    const query = "SELECT * FROM templates WHERE id = $1";
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      ownerId: row.owner_id,
      public: row.public,
      usageCount: row.usage_count,
      metadata: row.metadata,
      createdAt: row.created_at,
    };
  }

  async findByOwnerId(ownerId: string): Promise<Template[]> {
    const query =
      "SELECT * FROM templates WHERE owner_id = $1 ORDER BY created_at DESC";
    const result = await pool.query(query, [ownerId]);

    return result.rows.map((row: TemplateRow) => ({
      id: row.id,
      ownerId: row.owner_id,
      public: row.public,
      usageCount: row.usage_count,
      metadata: row.metadata || undefined,
      createdAt: row.created_at,
    }));
  }

  async findPublic(): Promise<Template[]> {
    const query =
      "SELECT * FROM templates WHERE public = true ORDER BY created_at DESC";
    const result = await pool.query(query);

    return result.rows.map((row: TemplateRow) => ({
      id: row.id,
      ownerId: row.owner_id,
      public: row.public,
      usageCount: row.usage_count,
      metadata: row.metadata || undefined,
      createdAt: row.created_at,
    }));
  }

  async update(
    id: string,
    updates: Partial<Omit<Template, "id" | "createdAt" | "ownerId">>,
  ): Promise<Template> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.public !== undefined) {
      fields.push(`public = $${index}`);
      values.push(updates.public);
      index++;
    }

    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${index}`);
      values.push(updates.metadata ? JSON.stringify(updates.metadata) : null);
      index++;
    }

    values.push(id);

    const query = `
      UPDATE templates 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new Error("Template not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      ownerId: row.owner_id,
      public: row.public,
      usageCount: row.usage_count,
      metadata: row.metadata,
      createdAt: row.created_at,
    };
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM templates WHERE id = $1";
    const result = await pool.query(query, [id]);

    return (result.rowCount || 0) > 0;
  }

  async incrementUsageCount(id: string): Promise<Template> {
    const query = `
      UPDATE templates 
      SET usage_count = usage_count + 1
      WHERE id = $1
      RETURNING *
    `;

    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      throw new Error("Template not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      ownerId: row.owner_id,
      public: row.public,
      usageCount: row.usage_count,
      metadata: row.metadata,
      createdAt: row.created_at,
    };
  }
}
