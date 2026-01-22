import { DataRetentionPolicy, DataRetentionPolicyEntity } from './DataRetentionPolicy';
import { DataRetentionPolicyRepository } from './DataRetentionPolicyRepository';

export interface DataRetentionServiceInterface {
  createPolicy(
    serviceName: string,
    dataType: string,
    retentionPeriod: number,
    retentionType: 'delete' | 'anonymize' | 'archive'
  ): Promise<DataRetentionPolicy>;
  
  getPolicyById(id: string): Promise<DataRetentionPolicy | null>;
  getPoliciesByService(serviceName: string): Promise<DataRetentionPolicy[]>;
  getPoliciesByDataType(dataType: string): Promise<DataRetentionPolicy[]>;
  getAllPolicies(): Promise<DataRetentionPolicy[]>;
  
  updatePolicy(
    id: string,
    updates: Partial<Pick<DataRetentionPolicy, 'retentionPeriod' | 'retentionType' | 'legalHold'>>
  ): Promise<DataRetentionPolicy>;
  
  deletePolicy(id: string): Promise<void>;
  
  enforceDataRetention(serviceName: string, dataType: string): Promise<number>;
  enforceAllDataRetention(): Promise<{ [key: string]: number }>;
}

export class DataRetentionService implements DataRetentionServiceInterface {
  private repository: DataRetentionPolicyRepository;
  private serviceAdapters: Map<string, DataRetentionAdapter> = new Map();

  constructor(repository: DataRetentionPolicyRepository) {
    this.repository = repository;
  }

  registerServiceAdapter(serviceName: string, adapter: DataRetentionAdapter): void {
    this.serviceAdapters.set(serviceName, adapter);
  }

  async createPolicy(
    serviceName: string,
    dataType: string,
    retentionPeriod: number,
    retentionType: 'delete' | 'anonymize' | 'archive'
  ): Promise<DataRetentionPolicy> {
    try {
      const policy = DataRetentionPolicyEntity.create(
        serviceName,
        dataType,
        retentionPeriod,
        retentionType
      );
      
      await this.repository.save(policy);
      
      console.log(`Created data retention policy for ${serviceName}.${dataType}: ${retentionPeriod} days, ${retentionType}`);
      return policy;
    } catch (error) {
      console.error('Failed to create data retention policy', error);
      throw error;
    }
  }

  async getPolicyById(id: string): Promise<DataRetentionPolicy | null> {
    try {
      return await this.repository.findById(id);
    } catch (error) {
      console.error('Failed to retrieve data retention policy by ID', error);
      throw error;
    }
  }

  async getPoliciesByService(serviceName: string): Promise<DataRetentionPolicy[]> {
    try {
      return await this.repository.findByServiceName(serviceName);
    } catch (error) {
      console.error('Failed to retrieve data retention policies by service', error);
      throw error;
    }
  }

  async getPoliciesByDataType(dataType: string): Promise<DataRetentionPolicy[]> {
    try {
      return await this.repository.findByDataType(dataType);
    } catch (error) {
      console.error('Failed to retrieve data retention policies by data type', error);
      throw error;
    }
  }

  async getAllPolicies(): Promise<DataRetentionPolicy[]> {
    try {
      return await this.repository.findAll();
    } catch (error) {
      console.error('Failed to retrieve all data retention policies', error);
      throw error;
    }
  }

  async updatePolicy(
    id: string,
    updates: Partial<Pick<DataRetentionPolicy, 'retentionPeriod' | 'retentionType' | 'legalHold'>>
  ): Promise<DataRetentionPolicy> {
    try {
      const policy = await this.repository.findById(id);
      if (!policy) {
        throw new Error('Data retention policy not found');
      }

      // Apply updates
      if (updates.retentionPeriod !== undefined) {
        policy.retentionPeriod = updates.retentionPeriod;
      }
      if (updates.retentionType !== undefined) {
        policy.retentionType = updates.retentionType;
      }
      if (updates.legalHold !== undefined) {
        policy.legalHold = updates.legalHold;
      }
      policy.updatedAt = new Date();

      await this.repository.update(policy);
      
      console.log(`Updated data retention policy ${id}`);
      return policy;
    } catch (error) {
      console.error('Failed to update data retention policy', error);
      throw error;
    }
  }

  async deletePolicy(id: string): Promise<void> {
    try {
      await this.repository.deleteById(id);
      console.log(`Deleted data retention policy ${id}`);
    } catch (error) {
      console.error('Failed to delete data retention policy', error);
      throw error;
    }
  }

  async enforceDataRetention(serviceName: string, dataType: string): Promise<number> {
    try {
      const policy = await this.repository.findByServiceAndDataType(serviceName, dataType);
      if (!policy) {
        console.warn(`No data retention policy found for ${serviceName}.${dataType}`);
        return 0;
      }

      // Check if there's a legal hold
      if (policy.legalHold) {
        console.log(`Skipping data retention enforcement for ${serviceName}.${dataType} due to legal hold`);
        return 0;
      }

      // Get the service adapter
      const adapter = this.serviceAdapters.get(serviceName);
      if (!adapter) {
        console.warn(`No data retention adapter found for service ${serviceName}`);
        return 0;
      }

      // Calculate cutoff date
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - policy.retentionPeriod);

      // Enforce retention based on policy type
      let count = 0;
      switch (policy.retentionType) {
        case 'delete':
          count = await adapter.deleteDataOlderThan(dataType, cutoffDate);
          break;
        case 'anonymize':
          count = await adapter.anonymizeDataOlderThan(dataType, cutoffDate);
          break;
        case 'archive':
          count = await adapter.archiveDataOlderThan(dataType, cutoffDate);
          break;
      }

      console.log(`Enforced data retention for ${serviceName}.${dataType}: ${count} records processed`);
      return count;
    } catch (error) {
      console.error(`Failed to enforce data retention for ${serviceName}.${dataType}`, error);
      throw error;
    }
  }

  async enforceAllDataRetention(): Promise<{ [key: string]: number }> {
    try {
      const policies = await this.repository.findAll();
      const results: { [key: string]: number } = {};

      for (const policy of policies) {
        // Skip policies with legal holds
        if (policy.legalHold) {
          console.log(`Skipping data retention enforcement for ${policy.serviceName}.${policy.dataType} due to legal hold`);
          continue;
        }

        const key = `${policy.serviceName}.${policy.dataType}`;
        results[key] = await this.enforceDataRetention(policy.serviceName, policy.dataType);
      }

      console.log('Enforced data retention for all policies');
      return results;
    } catch (error) {
      console.error('Failed to enforce data retention for all policies', error);
      throw error;
    }
  }
}

export interface DataRetentionAdapter {
  deleteDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  anonymizeDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  archiveDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
}