import { DsrDeletionRequest } from '../models/DsrDeletionRequest';

export interface DsrDeletionRequestRepository {
  save(request: DsrDeletionRequest): Promise<void>;
  findById(id: string): Promise<DsrDeletionRequest | null>;
  findByUserId(userId: string): Promise<DsrDeletionRequest[]>;
  deleteById(id: string): Promise<void>;
}