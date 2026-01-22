import { DataRetentionPolicy } from './DataRetentionPolicy';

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