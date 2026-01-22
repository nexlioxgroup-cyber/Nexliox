import { Pool } from 'pg';
import { AssetRepository } from '../../domain/repositories';
import { Asset } from '../../domain/models';

export class AssetRepositoryImpl implements AssetRepository {
  constructor(private dbPool: Pool) {}

  async create(asset: Omit<Asset, 'id' | 'createdAt'>): Promise<Asset> {
    const query = `
      INSERT INTO assets (storage_ref, metadata, license_info)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const values = [
      asset.storageRef,
      asset.metadata ? JSON.stringify(asset.metadata) : null,
      asset.licenseInfo ? JSON.stringify(asset.licenseInfo) : null
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToAsset(result.rows[0]);
  }

  async findById(id: string): Promise<Asset | null> {
    const query = 'SELECT * FROM assets WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToAsset(result.rows[0]) : null;
  }

  async update(asset: Asset): Promise<Asset> {
    const fields = [];
    const values = [];
    let index = 1;

    if (asset.storageRef !== undefined) {
      fields.push(`storage_ref = $${index++}`);
      values.push(asset.storageRef);
    }
    
    if (asset.metadata !== undefined) {
      fields.push(`metadata = $${index++}`);
      values.push(asset.metadata ? JSON.stringify(asset.metadata) : null);
    }
    
    if (asset.licenseInfo !== undefined) {
      fields.push(`license_info = $${index++}`);
      values.push(asset.licenseInfo ? JSON.stringify(asset.licenseInfo) : null);
    }
    
    values.push(asset.id); // For the WHERE clause
    
    const query = `
      UPDATE assets 
      SET ${fields.join(', ')}
      WHERE id = $${index}
      RETURNING *
    `;
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToAsset(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM assets WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  private mapRowToAsset(row: any): Asset {
    return {
      id: row.id,
      storageRef: row.storage_ref,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      licenseInfo: row.license_info ? JSON.parse(row.license_info) : undefined,
      createdAt: row.created_at
    };
  }
}