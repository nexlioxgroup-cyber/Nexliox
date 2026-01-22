import { Pool } from 'pg';
import { Advertiser, AdvertiserTier } from '../../domain/models/Advertiser';
import { AdvertiserRepository } from '../../domain/repositories/AdvertiserRepository';

export class PostgreSQLAdvertiserRepository implements AdvertiserRepository {
  constructor(private dbPool: Pool) {}

  async create(advertiser: Omit<Advertiser, 'id' | 'createdAt' | 'updatedAt'>): Promise<Advertiser> {
    const query = `
      INSERT INTO advertisers (
        name, email, tier, billing_address, contact_phone, kyc_status
      ) VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    
    const values = [
      advertiser.name,
      advertiser.email,
      advertiser.tier,
      advertiser.billingAddress,
      advertiser.contactPhone,
      advertiser.kycStatus
    ];
    
    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async findById(id: string): Promise<Advertiser | null> {
    const query = 'SELECT * FROM advertisers WHERE id = $1';
    const result = await this.dbPool.query(query, [id]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByEmail(email: string): Promise<Advertiser | null> {
    const query = 'SELECT * FROM advertisers WHERE email = $1';
    const result = await this.dbPool.query(query, [email]);
    return result.rows.length ? result.rows[0] : null;
  }

  async findByTier(tier: AdvertiserTier): Promise<Advertiser[]> {
    const query = 'SELECT * FROM advertisers WHERE tier = $1 ORDER BY created_at DESC';
    const result = await this.dbPool.query(query, [tier]);
    return result.rows;
  }

  async update(id: string, updates: Partial<Advertiser>): Promise<Advertiser> {
    const fields = [];
    const values = [];
    let index = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(updates.name);
    }
    
    if (updates.email !== undefined) {
      fields.push(`email = $${index++}`);
      values.push(updates.email);
    }
    
    if (updates.tier !== undefined) {
      fields.push(`tier = $${index++}`);
      values.push(updates.tier);
    }
    
    if (updates.billingAddress !== undefined) {
      fields.push(`billing_address = $${index++}`);
      values.push(updates.billingAddress);
    }
    
    if (updates.contactPhone !== undefined) {
      fields.push(`contact_phone = $${index++}`);
      values.push(updates.contactPhone);
    }
    
    if (updates.kycStatus !== undefined) {
      fields.push(`kyc_status = $${index++}`);
      values.push(updates.kycStatus);
    }

    if (fields.length === 0) {
      return this.findById(id) as Promise<Advertiser>;
    }

    values.push(id);
    const query = `
      UPDATE advertisers 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *
    `;

    const result = await this.dbPool.query(query, values);
    return result.rows[0];
  }

  async delete(id: string): Promise<void> {
    const query = 'DELETE FROM advertisers WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }
}