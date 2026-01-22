import { Asset, AssetJob } from "../../domain/models/Draft";
import { AssetRepository } from "../../domain/repositories/AssetRepository";
import { pool } from "../database/connection";
import { v4 as uuidv4 } from "uuid";

interface AssetRow {
  id: string;
  storage_ref: string;
  metadata: Record<string, any> | null;
  license_info: Record<string, any> | null;
  created_at: Date;
}

interface AssetJobRow {
  id: string;
  job_type: string;
  status: string;
  worker_id: string | null;
  created_at: Date;
  updated_at: Date;
}

export class AssetRepositoryImpl implements AssetRepository {
  async createAsset(asset: Omit<Asset, "id" | "createdAt">): Promise<Asset> {
    const id = uuidv4();
    const createdAt = new Date();

    const query = `
      INSERT INTO assets (id, storage_ref, metadata, license_info, created_at)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const values = [
      id,
      asset.storageRef,
      asset.metadata ? JSON.stringify(asset.metadata) : null,
      asset.licenseInfo ? JSON.stringify(asset.licenseInfo) : null,
      createdAt,
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      storageRef: row.storage_ref,
      metadata: row.metadata,
      licenseInfo: row.license_info,
      createdAt: row.created_at,
    };
  }

  async findAssetById(id: string): Promise<Asset | null> {
    const query = "SELECT * FROM assets WHERE id = $1";
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      storageRef: row.storage_ref,
      metadata: row.metadata,
      licenseInfo: row.license_info,
      createdAt: row.created_at,
    };
  }

  async updateAsset(
    id: string,
    updates: Partial<Omit<Asset, "id" | "createdAt">>,
  ): Promise<Asset> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${index}`);
      values.push(updates.metadata ? JSON.stringify(updates.metadata) : null);
      index++;
    }

    if (updates.licenseInfo !== undefined) {
      fields.push(`license_info = $${index}`);
      values.push(
        updates.licenseInfo ? JSON.stringify(updates.licenseInfo) : null,
      );
      index++;
    }

    values.push(id);

    const query = `
      UPDATE assets 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new Error("Asset not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      storageRef: row.storage_ref,
      metadata: row.metadata,
      licenseInfo: row.license_info,
      createdAt: row.created_at,
    };
  }

  async deleteAsset(id: string): Promise<boolean> {
    const query = "DELETE FROM assets WHERE id = $1";
    const result = await pool.query(query, [id]);

    return (result.rowCount || 0) > 0;
  }

  async createAssetJob(
    job: Omit<AssetJob, "id" | "createdAt" | "updatedAt">,
  ): Promise<AssetJob> {
    const id = uuidv4();
    const createdAt = new Date();
    const updatedAt = new Date();

    const query = `
      INSERT INTO asset_jobs (id, job_type, status, worker_id, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;

    const values = [
      id,
      job.jobType,
      job.status,
      job.workerId || null,
      createdAt,
      updatedAt,
    ];

    const result = await pool.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      jobType: row.job_type,
      status: row.status as "pending" | "processing" | "completed" | "failed",
      workerId: row.worker_id || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async findAssetJobById(id: string): Promise<AssetJob | null> {
    const query = "SELECT * FROM asset_jobs WHERE id = $1";
    const result = await pool.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      jobType: row.job_type,
      status: row.status as "pending" | "processing" | "completed" | "failed",
      workerId: row.worker_id || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async findPendingJobs(): Promise<AssetJob[]> {
    const query =
      "SELECT * FROM asset_jobs WHERE status = $1 ORDER BY created_at ASC";
    const result = await pool.query(query, ["pending"]);

    return result.rows.map((row: AssetJobRow) => ({
      id: row.id,
      jobType: row.job_type,
      status: row.status as "pending" | "processing" | "completed" | "failed",
      workerId: row.worker_id || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  }

  async updateAssetJob(
    id: string,
    updates: Partial<Omit<AssetJob, "id" | "createdAt">>,
  ): Promise<AssetJob> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.status !== undefined) {
      fields.push(`status = $${index}`);
      values.push(updates.status);
      index++;
    }

    if (updates.workerId !== undefined) {
      fields.push(`worker_id = $${index}`);
      values.push(updates.workerId || null);
      index++;
    }

    fields.push(`updated_at = $${index}`);
    values.push(new Date());
    index++;

    values.push(id);

    const query = `
      UPDATE asset_jobs 
      SET ${fields.join(", ")}
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      throw new Error("Asset job not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      jobType: row.job_type,
      status: row.status as "pending" | "processing" | "completed" | "failed",
      workerId: row.worker_id || undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  async deleteAssetJob(id: string): Promise<boolean> {
    const query = "DELETE FROM asset_jobs WHERE id = $1";
    const result = await pool.query(query, [id]);

    return (result.rowCount || 0) > 0;
  }
}
