import { Dispute } from '../models/Dispute';

export interface DisputeRepository {
  save(dispute: Dispute): Promise<void>;
  findById(id: string): Promise<Dispute | null>;
  findByPaymentIntentId(paymentIntentId: string): Promise<Dispute[]>;
  findByStatus(status: string): Promise<Dispute[]>;
  findUpdatedAfter(timestamp: Date): Promise<Dispute[]>;
  deleteById(id: string): Promise<void>;
  close(): Promise<void>;
}