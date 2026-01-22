// Local implementation of data retention service interfaces to avoid cross-package imports

export interface DataRetentionPolicy {
  id: string;
  serviceName: string;
  dataType: string;
  retentionPeriod: number; // in days
  retentionType: 'delete' | 'anonymize' | 'archive';
  legalHold: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface DataRetentionAdapter {
  deleteDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  anonymizeDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
  archiveDataOlderThan(dataType: string, cutoffDate: Date): Promise<number>;
}

export interface DataRetentionPolicyRepository {
  save(policy: DataRetentionPolicy): Promise<void>;
  findById(id: string): Promise<DataRetentionPolicy | null>;
  findByServiceName(serviceName: string): Promise<DataRetentionPolicy[]>;
  findByDataType(dataType: string): Promise<DataRetentionPolicy[]>;
  findByServiceAndDataType(serviceName: string, dataType: string): Promise<DataRetentionPolicy | null>;
  findAll(): Promise<DataRetentionPolicy[]>;
  deleteById(id: string): Promise<void>;
  update(policy: DataRetentionPolicy): Promise<void>;
}

export class DataRetentionService {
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
      const policy: DataRetentionPolicy = {
        id: `drp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        serviceName,
        dataType,
        retentionPeriod,
        retentionType,
        legalHold: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      await this.repository.save(policy);
      
      console.log(`Created data retention policy for ${serviceName}.${dataType}: ${retentionPeriod} days, ${retentionType}`);
      return policy;
    } catch (error) {
      console.error('Failed to create data retention policy', error);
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
  
  async enforceAllPolicies(): Promise<void> {
    try {
      console.log('Enforcing all data retention policies');
      
      // Get all policies
      const policies = await this.repository.findAll();
      
      // Enforce each policy
      for (const policy of policies) {
        // Skip policies with legal hold
        if (policy.legalHold) {
          console.log(`Skipping policy ${policy.id} due to legal hold`);
          continue;
        }
        
        try {
          await this.enforceDataRetention(policy.serviceName, policy.dataType);
        } catch (error) {
          console.error(`Failed to enforce policy ${policy.id}`, error);
        }
      }
      
      console.log('Completed enforcement of all data retention policies');
    } catch (error) {
      console.error('Failed to enforce all data retention policies', error);
      throw error;
    }
  }
}

export class DataRetentionEnforcementJob {
  private readonly dataRetentionService: DataRetentionService;
  private enforcementInterval: NodeJS.Timeout | null = null;

  constructor(dataRetentionService: DataRetentionService) {
    this.dataRetentionService = dataRetentionService;
  }

  /**
   * Start enforcing data retention policies
   * @param intervalMs Enforcement interval in milliseconds (default: 86400000ms = 24 hours)
   */
  start(intervalMs: number = 86400000): void {
    if (this.enforcementInterval) {
      console.warn('Data Retention Enforcement Job is already running');
      return;
    }

    console.log(`Starting Data Retention Enforcement Job with interval ${intervalMs}ms`);
    
    this.enforcementInterval = setInterval(async () => {
      try {
        await this.dataRetentionService.enforceAllPolicies();
      } catch (error) {
        console.error('Error enforcing data retention policies', error);
      }
    }, intervalMs);
  }

  /**
   * Stop enforcing data retention policies
   */
  stop(): void {
    if (this.enforcementInterval) {
      clearInterval(this.enforcementInterval);
      this.enforcementInterval = null;
      console.log('Data Retention Enforcement Job stopped');
    }
  }
}