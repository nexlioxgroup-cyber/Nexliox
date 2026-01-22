import { PayoutRequest, PayoutStatus } from "../../domain/models";
import { PayoutRequestRepository } from "../../domain/repositories";
import { PayoutService } from "./PayoutService";

export class PayoutServiceImpl implements PayoutService {
  constructor(private payoutRequestRepository: PayoutRequestRepository) {}

  async getPayoutRequest(id: string): Promise<PayoutRequest | null> {
    return this.payoutRequestRepository.findById(id);
  }

  async getPayoutRequestsByCreator(
    creatorId: string,
  ): Promise<PayoutRequest[]> {
    return this.payoutRequestRepository.findByCreatorId(creatorId);
  }

  async createPayoutRequest(
    creatorId: string,
    amount: number,
    currency: string,
  ): Promise<PayoutRequest> {
    return this.payoutRequestRepository.create({
      creatorId,
      amount,
      currency,
      status: PayoutStatus.PENDING,
      scheduledAt: new Date(),
    });
  }

  async updatePayoutStatus(
    id: string,
    status: PayoutStatus,
    failureReason?: string,
  ): Promise<PayoutRequest> {
    return this.payoutRequestRepository.updateStatus(id, status, failureReason);
  }

  async processPayouts(): Promise<void> {
    const pendingPayouts =
      await this.payoutRequestRepository.findPendingPayouts();

    for (const payout of pendingPayouts) {
      try {
        // Process the payout through the payments orchestration service
        // This is a placeholder for the actual implementation
        await this.payoutRequestRepository.updateStatus(
          payout.id,
          PayoutStatus.COMPLETED,
        );
      } catch (error: any) {
        await this.payoutRequestRepository.updateStatus(
          payout.id,
          PayoutStatus.FAILED,
          error.message || "Unknown error",
        );
      }
    }
  }

  async deletePayoutRequest(id: string): Promise<boolean> {
    return this.payoutRequestRepository.delete(id);
  }
}
