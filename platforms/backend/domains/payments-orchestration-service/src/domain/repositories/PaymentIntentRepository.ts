import { PaymentIntent } from '../models/PaymentIntent';

export interface PaymentIntentRepository {
  save(intent: PaymentIntent): Promise<void>;
  findById(id: string): Promise<PaymentIntent | null>;
  findByPayerId(payerId: string): Promise<PaymentIntent[]>;
  findByStatus(status: string): Promise<PaymentIntent[]>;
  findUpdatedAfter(timestamp: Date): Promise<PaymentIntent[]>;
  deleteById(id: string): Promise<void>;
}