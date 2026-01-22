import { Pool, QueryResult } from 'pg';
import { DataRetentionPolicyRepository } from './DataRetentionPolicyRepository';
import { DataRetentionPolicy } from './DataRetentionPolicy';

export class PostgreSQLDataRetentionPolicyRepository implements DataRetentionPolicyRepository {
  private dbPool: Pool;

  constructor(dbPool: Pool) {
    this.dbPool = dbPool;
  }

  async save(policy: DataRetentionPolicy): Promise<void> {
    const query = `
      INSERT INTO data_retention_policies (
        id, service_name, data_type, retention_period, retention_type, legal_hold, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    `;
    
    const values = [
      policy.id,
      policy.serviceName,
      policy.dataType,
      policy.retentionPeriod,
      policy.retentionType,
      policy.legalHold,
      policy.createdAt,
      policy.updatedAt
    ];
    
    await this.dbPool.query(query, values);
  }

  async findById(id: string): Promise<DataRetentionPolicy | null> {
    const query = 'SELECT * FROM data_retention_policies WHERE id = $1';
    const result: QueryResult = await this.dbPool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToPolicy(result.rows[0]);
  }

  async findByServiceName(serviceName: string): Promise<DataRetentionPolicy[]> {
    const query = 'SELECT * FROM data_retention_policies WHERE service_name = $1 ORDER BY data_type';
    const result: QueryResult = await this.dbPool.query(query, [serviceName]);
    
    return result.rows.map(row => this.mapRowToPolicy(row));
  }

  async findByDataType(dataType: string): Promise<DataRetentionPolicy[]> {
    const query = 'SELECT * FROM data_retention_policies WHERE data_type = $1 ORDER BY service_name';
    const result: QueryResult = await this.dbPool.query(query, [dataType]);
    
    return result.rows.map(row => this.mapRowToPolicy(row));
  }

  async findByServiceAndDataType(serviceName: string, dataType: string): Promise<DataRetentionPolicy | null> {
    const query = 'SELECT * FROM data_retention_policies WHERE service_name = $1 AND data_type = $2';
    const result: QueryResult = await this.dbPool.query(query, [serviceName, dataType]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToPolicy(result.rows[0]);
  }

  async findAll(): Promise<DataRetentionPolicy[]> {
    const query = 'SELECT * FROM data_retention_policies ORDER BY service_name, data_type';
    const result: QueryResult = await this.dbPool.query(query);
    
    return result.rows.map(row => this.mapRowToPolicy(row));
  }

  async deleteById(id: string): Promise<void> {
    const query = 'DELETE FROM data_retention_policies WHERE id = $1';
    await this.dbPool.query(query, [id]);
  }

  async update(policy: DataRetentionPolicy): Promise<void> {
    const query = `
      UPDATE data_retention_policies SET
        service_name = $1, data_type = $2, retention_period = $3, retention_type = $4,
        legal_hold = $5, updated_at = $6
      WHERE id = $7
    `;
    
    const values = [
      policy.serviceName,
      policy.dataType,
      policy.retentionPeriod,
      policy.retentionType,
      policy.legalHold,
      policy.updatedAt,
      policy.id
    ];
    
    await this.dbPool.query(query, values);
  }

  private mapRowToPolicy(row: any): DataRetentionPolicy {
    return {
      id: row.id,
      serviceName: row.service_name,
      dataType: row.data_type,
      retentionPeriod: row.retention_period,
      retentionType: row.retention_type,
      legalHold: row.legal_hold,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}