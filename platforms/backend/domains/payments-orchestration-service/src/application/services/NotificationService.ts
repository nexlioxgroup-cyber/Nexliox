import { KafkaProducerService, PaymentEventMessage } from '@infrastructure/services/KafkaProducerService';
import { PaymentIntent } from '@domain/models/PaymentIntent';
import { Payout } from '@domain/models/Payout';
import { Refund } from '@domain/models/Refund';
import { Dispute } from '@domain/models/Dispute';

export interface NotificationService {
  sendPaymentIntentCreated(paymentIntent: PaymentIntent): Promise<void>;
  sendPaymentIntentCaptured(paymentIntent: PaymentIntent): Promise<void>;
  sendPaymentIntentFailed(paymentIntent: PaymentIntent): Promise<void>;
  sendPayoutInitiated(payout: Payout): Promise<void>;
  sendPayoutCompleted(payout: Payout): Promise<void>;
  sendPayoutFailed(payout: Payout): Promise<void>;
  sendRefundCreated(refund: Refund): Promise<void>;
  sendRefundProcessed(refund: Refund): Promise<void>;
  sendRefundFailed(refund: Refund): Promise<void>;
  sendDisputeCreated(dispute: Dispute): Promise<void>;
  sendDisputeResolved(dispute: Dispute): Promise<void>;
  sendDisputeRejected(dispute: Dispute): Promise<void>;
}

export class NotificationServiceImpl implements NotificationService {
  private readonly kafkaProducer: KafkaProducerService;
  private readonly paymentEventsTopic: string = 'payment-events';
  private readonly notificationEventsTopic: string = 'notification-events';

  constructor(kafkaProducer: KafkaProducerService) {
    this.kafkaProducer = kafkaProducer;
  }

  async sendPaymentIntentCreated(paymentIntent: PaymentIntent): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'payment_intent.created',
      timestamp: new Date(),
      data: {
        id: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        payerId: paymentIntent.payerId,
        status: paymentIntent.status,
        methodToken: paymentIntent.methodToken,
        createdAt: paymentIntent.createdAt
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, paymentIntent.payerId);
  }

  async sendPaymentIntentCaptured(paymentIntent: PaymentIntent): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'payment_intent.captured',
      timestamp: new Date(),
      data: {
        id: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        payerId: paymentIntent.payerId,
        status: paymentIntent.status,
        capturedAt: new Date()
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, paymentIntent.payerId);
  }

  async sendPaymentIntentFailed(paymentIntent: PaymentIntent): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'payment_intent.failed',
      timestamp: new Date(),
      data: {
        id: paymentIntent.id,
        amount: paymentIntent.amount,
        currency: paymentIntent.currency,
        payerId: paymentIntent.payerId,
        status: paymentIntent.status,
        failureReason: (paymentIntent as any).failureReason || 'unknown'
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, paymentIntent.payerId);
  }

  async sendPayoutInitiated(payout: Payout): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'payout.initiated',
      timestamp: new Date(),
      data: {
        id: payout.id,
        userId: payout.userId,
        amount: payout.amount,
        currency: payout.currency,
        status: payout.status,
        scheduledAt: payout.scheduledAt,
        riskLevel: payout.riskLevel
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, payout.userId);
  }

  async sendPayoutCompleted(payout: Payout): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'payout.completed',
      timestamp: new Date(),
      data: {
        id: payout.id,
        userId: payout.userId,
        amount: payout.amount,
        currency: payout.currency,
        status: payout.status,
        completedAt: payout.completedAt
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, payout.userId);
  }

  async sendPayoutFailed(payout: Payout): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'payout.failed',
      timestamp: new Date(),
      data: {
        id: payout.id,
        userId: payout.userId,
        amount: payout.amount,
        currency: payout.currency,
        status: payout.status,
        failureReason: (payout as any).failureReason || 'unknown'
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, payout.userId);
  }

  async sendRefundCreated(refund: Refund): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'refund.created',
      timestamp: new Date(),
      data: {
        id: refund.id,
        paymentIntentId: refund.paymentIntentId,
        amount: refund.amount,
        status: refund.status,
        reason: refund.reason,
        createdAt: refund.createdAt
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    // Use payment intent ID as key for refund events
    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, refund.paymentIntentId);
  }

  async sendRefundProcessed(refund: Refund): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'refund.processed',
      timestamp: new Date(),
      data: {
        id: refund.id,
        paymentIntentId: refund.paymentIntentId,
        amount: refund.amount,
        status: refund.status,
        processedAt: new Date()
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, refund.paymentIntentId);
  }

  async sendRefundFailed(refund: Refund): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'refund.failed',
      timestamp: new Date(),
      data: {
        id: refund.id,
        paymentIntentId: refund.paymentIntentId,
        amount: refund.amount,
        status: refund.status,
        failureReason: (refund as any).failureReason || 'unknown'
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, refund.paymentIntentId);
  }

  async sendDisputeCreated(dispute: Dispute): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'dispute.created',
      timestamp: new Date(),
      data: {
        id: dispute.id,
        paymentIntentId: dispute.paymentIntentId,
        status: dispute.status,
        reason: dispute.reason,
        createdAt: dispute.createdAt
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, dispute.paymentIntentId);
  }

  async sendDisputeResolved(dispute: Dispute): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'dispute.resolved',
      timestamp: new Date(),
      data: {
        id: dispute.id,
        paymentIntentId: dispute.paymentIntentId,
        status: dispute.status,
        resolvedAt: new Date()
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, dispute.paymentIntentId);
  }

  async sendDisputeRejected(dispute: Dispute): Promise<void> {
    const message: PaymentEventMessage = {
      eventType: 'dispute.rejected',
      timestamp: new Date(),
      data: {
        id: dispute.id,
        paymentIntentId: dispute.paymentIntentId,
        status: dispute.status,
        rejectedAt: new Date()
      },
      metadata: {
        service: 'payments-orchestration'
      }
    };

    await this.kafkaProducer.sendPaymentEvent(this.paymentEventsTopic, message, dispute.paymentIntentId);
  }
}