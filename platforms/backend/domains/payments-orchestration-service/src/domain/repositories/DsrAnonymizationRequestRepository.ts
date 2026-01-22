import { DsrAnonymizationRequest } from '../models/DsrAnonymizationRequest';

export interface DsrAnonymizationRequestRepository {
  save(request: DsrAnonymizationRequest): Promise<void>;
  findById(id: string): Promise<DsrAnonymizationRequest | null>;
  findByUserId(userId: string): Promise<DsrAnonymizationRequest[]>;
  findByStatus(status: string): Promise<DsrAnonymizationRequest[]>;
  deleteById(id: string): Promise<void>;
  close(): Promise<void>;
}