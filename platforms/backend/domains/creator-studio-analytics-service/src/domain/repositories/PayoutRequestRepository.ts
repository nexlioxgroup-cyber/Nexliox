import { PayoutRequest, PayoutStatus } from "../models/PayoutRequest";

export interface PayoutRequestRepository {
  findById(id: string): Promise<PayoutRequest | null>;
  findByCreatorId(creatorId: string): Promise<PayoutRequest[]>;
  create(
    payout: Omit<PayoutRequest, "id" | "createdAt" | "updatedAt">,
  ): Promise<PayoutRequest>;
  update(id: string, updates: Partial<PayoutRequest>): Promise<PayoutRequest>;
  updateStatus(
    id: string,
    status: PayoutStatus,
    failureReason?: string,
  ): Promise<PayoutRequest>;
  delete(id: string): Promise<boolean>;
  findPendingPayouts(): Promise<PayoutRequest[]>;
}
