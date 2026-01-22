import { Pool } from 'pg';
import { CopyrightPolicyRepository } from '../../domain/repositories/CopyrightPolicyRepository';
import { CopyrightPolicy } from '../../domain/models/CopyrightPolicy';

export class PostgresCopyrightPolicyRepository implements CopyrightPolicyRepository {
  constructor(private dbPool: Pool) {}

  async create(policy: CopyrightPolicy): Promise<CopyrightPolicy> {
    const query = `
      INSERT INTO copyright_policies (id, reference_id, action, region, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *;
    `;
    
    const values = [
      policy.id,
      policy.referenceId,
      policy.action,
      policy.region || null,
      policy.createdAt,
      policy.updatedAt
    ];
    
    const result = await this.dbPool.query(query, values);
    return this.mapRowToCopyrightPolicy(result.rows[0]);
  }

  async findById(id: string): Promise<CopyrightPolicy | null> {
    const query = 'SELECT * FROM copyright_policies WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToCopyrightPolicy(result.rows[0]);
  }

  async findByReferenceId(referenceId: string): Promise<CopyrightPolicy | null> {
    const query = 'SELECT * FROM copyright_policies WHERE reference_id = $1';
    const result = await this.dbPool.query(query, [referenceId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToCopyrightPolicy(result.rows[0]);
  }

  async update(id: string, updates: Partial<CopyrightPolicy>): Promise<CopyrightPolicy> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;
    
    if (updates.action !== undefined) {
      fields.push(`action = $${index++}`);
      values.push(updates.action);
    }
    
    if (updates.region !== undefined) {
      fields.push(`region = $${index++}`);
      values.push(updates.region || null);
    }
    
    fields.push(`updated_at = $${index++}`);
    values.push(new Date());
    
    values.push(id);
    
    const query = `UPDATE copyright_policies SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`;
    const result = await this.dbPool.query(query, values);
    
    return this.mapRowToCopyrightPolicy(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM copyright_policies WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async findByRegion(region: string): Promise<CopyrightPolicy[]> {
    const query = 'SELECT * FROM copyright_policies WHERE region = $1';
    const result = await this.dbPool.query(query, [region]);
    
    return result.rows.map(row => this.mapRowToCopyrightPolicy(row));
  }

  private mapRowToCopyrightPolicy(row: any): CopyrightPolicy {
    return {
      id: row.id,
      referenceId: row.reference_id,
      action: row.action,
      region: row.region,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}