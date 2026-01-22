import { Refund } from '../models/Refund';

export interface RefundRepository {
  save(refund: Refund): Promise<void>;
  findById(id: string): Promise<Refund | null>;
  findByPaymentIntentId(paymentIntentId: string): Promise<Refund[]>;
  findByStatus(status: string): Promise<Refund[]>;
  findUpdatedAfter(timestamp: Date): Promise<Refund[]>;
  deleteById(id: string): Promise<void>;
  close(): Promise<void>;
}