import { RefundEntity } from '@domain/models/Refund';

export interface CreateRefundRequest {
  paymentIntentId: string;
  amount: number;
  reason?: string;
}

export class RefundService {
  private refunds: Map<string, RefundEntity> = new Map();

  createRefund(request: CreateRefundRequest): RefundEntity {
    const refund = RefundEntity.create(
      request.paymentIntentId,
      request.amount,
      request.reason
    );

    this.refunds.set(refund.id, refund);
    return refund;
  }

  processRefund(refundId: string): RefundEntity {
    const refund = this.refunds.get(refundId);
    if (!refund) {
      throw new Error(`Refund with ID ${refundId} not found`);
    }

    refund.process();
    return refund;
  }

  failRefund(refundId: string): RefundEntity {
    const refund = this.refunds.get(refundId);
    if (!refund) {
      throw new Error(`Refund with ID ${refundId} not found`);
    }

    refund.fail();
    return refund;
  }

  getRefund(refundId: string): RefundEntity | undefined {
    return this.refunds.get(refundId);
  }

  getPaymentRefunds(paymentIntentId: string): RefundEntity[] {
    const paymentRefunds: RefundEntity[] = [];
    for (const refund of this.refunds.values()) {
      if (refund.paymentIntentId === paymentIntentId) {
        paymentRefunds.push(refund);
      }
    }
    return paymentRefunds;
  }

  getAllRefunds(): RefundEntity[] {
    return Array.from(this.refunds.values());
  }
}