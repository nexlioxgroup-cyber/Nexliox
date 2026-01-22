import { PayoutRequest, PayoutStatus } from "../../domain/models";

export interface PayoutService {
  getPayoutRequest(id: string): Promise<PayoutRequest | null>;
  getPayoutRequestsByCreator(creatorId: string): Promise<PayoutRequest[]>;
  createPayoutRequest(
    creatorId: string,
    amount: number,
    currency: string,
  ): Promise<PayoutRequest>;
  updatePayoutStatus(
    id: string,
    status: PayoutStatus,
    failureReason?: string,
  ): Promise<PayoutRequest>;
  processPayouts(): Promise<void>;
  deletePayoutRequest(id: string): Promise<boolean>;
}
