import { Escrow } from '../models/Escrow';

export interface EscrowRepository {
  save(escrow: Escrow): Promise<void>;
  findById(id: string): Promise<Escrow | null>;
  findByPaymentIntentId(paymentIntentId: string): Promise<Escrow | null>;
  findByPayerId(payerId: string): Promise<Escrow[]>;
  findByPayeeId(payeeId: string): Promise<Escrow[]>;
  findByStatus(status: string): Promise<Escrow[]>;
  findPendingAutoReleases(): Promise<Escrow[]>;
  deleteById(id: string): Promise<void>;
}