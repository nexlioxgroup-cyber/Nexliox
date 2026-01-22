import { DsrExportRequest } from '../models/DsrExportRequest';

export interface DsrExportRequestRepository {
  save(request: DsrExportRequest): Promise<void>;
  findById(id: string): Promise<DsrExportRequest | null>;
  findByUserId(userId: string): Promise<DsrExportRequest[]>;
  findByStatus(status: string): Promise<DsrExportRequest[]>;
  deleteById(id: string): Promise<void>;
  deleteExpired(): Promise<number>;
  close(): Promise<void>;
}