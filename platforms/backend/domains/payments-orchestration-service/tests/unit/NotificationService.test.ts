import { NotificationServiceImpl } from '../../src/application/services/NotificationService';
import { PaymentIntent } from '../../src/domain/models/PaymentIntent';
import { Payout } from '../../src/domain/models/Payout';
import { Refund } from '../../src/domain/models/Refund';
import { Dispute } from '../../src/domain/models/Dispute';

describe('NotificationServiceImpl', () => {
  let notificationService: NotificationServiceImpl;
  let mockKafkaProducer: any;

  beforeEach(() => {
    // Create mock Kafka producer
    mockKafkaProducer = {
      sendPaymentEvent: jest.fn(),
    };

    // Create notification service with mock producer
    notificationService = new NotificationServiceImpl(mockKafkaProducer);
  });

  describe('sendPaymentIntentCreated', () => {
    it('should send a payment intent created event', async () => {
      const paymentIntent: PaymentIntent = {
        id: 'pi_123',
        methodToken: 'pm_123',
        payerId: 'user_123',
        amount: 1000,
        currency: 'usd',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendPaymentIntentCreated(paymentIntent);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'payment_intent.created',
          timestamp: expect.any(Date),
          data: {
            id: 'pi_123',
            amount: 1000,
            currency: 'usd',
            payerId: 'user_123',
            status: 'pending',
            methodToken: 'pm_123',
            createdAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'user_123'
      );
    });
  });

  describe('sendPaymentIntentCaptured', () => {
    it('should send a payment intent captured event', async () => {
      const paymentIntent: PaymentIntent = {
        id: 'pi_123',
        methodToken: 'pm_123',
        payerId: 'user_123',
        amount: 1000,
        currency: 'usd',
        status: 'captured',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendPaymentIntentCaptured(paymentIntent);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'payment_intent.captured',
          timestamp: expect.any(Date),
          data: {
            id: 'pi_123',
            amount: 1000,
            currency: 'usd',
            payerId: 'user_123',
            status: 'captured',
            capturedAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'user_123'
      );
    });
  });

  describe('sendPaymentIntentFailed', () => {
    it('should send a payment intent failed event', async () => {
      const paymentIntent: PaymentIntent = {
        id: 'pi_123',
        methodToken: 'pm_123',
        payerId: 'user_123',
        amount: 1000,
        currency: 'usd',
        status: 'failed',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendPaymentIntentFailed(paymentIntent);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'payment_intent.failed',
          timestamp: expect.any(Date),
          data: {
            id: 'pi_123',
            amount: 1000,
            currency: 'usd',
            payerId: 'user_123',
            status: 'failed',
            failureReason: 'unknown',
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'user_123'
      );
    });
  });

  describe('sendPayoutInitiated', () => {
    it('should send a payout initiated event', async () => {
      const payout: Payout = {
        id: 'po_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'pending',
        scheduledAt: new Date(),
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'low',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendPayoutInitiated(payout);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'payout.initiated',
          timestamp: expect.any(Date),
          data: {
            id: 'po_123',
            userId: 'user_123',
            amount: 1000,
            currency: 'usd',
            status: 'pending',
            scheduledAt: expect.any(Date),
            riskLevel: 'low',
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'user_123'
      );
    });
  });

  describe('sendPayoutCompleted', () => {
    it('should send a payout completed event', async () => {
      const completedAt = new Date();
      const payout: Payout = {
        id: 'po_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'completed',
        scheduledAt: new Date(),
        completedAt: completedAt,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'low',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendPayoutCompleted(payout);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'payout.completed',
          timestamp: expect.any(Date),
          data: {
            id: 'po_123',
            userId: 'user_123',
            amount: 1000,
            currency: 'usd',
            status: 'completed',
            completedAt: completedAt,
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'user_123'
      );
    });
  });

  describe('sendPayoutFailed', () => {
    it('should send a payout failed event', async () => {
      const payout: Payout = {
        id: 'po_123',
        userId: 'user_123',
        payoutRef: 'payout_ref_123',
        status: 'failed',
        scheduledAt: new Date(),
        completedAt: undefined,
        amount: 1000,
        currency: 'usd',
        riskLevel: 'low',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendPayoutFailed(payout);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'payout.failed',
          timestamp: expect.any(Date),
          data: {
            id: 'po_123',
            userId: 'user_123',
            amount: 1000,
            currency: 'usd',
            status: 'failed',
            failureReason: 'unknown',
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'user_123'
      );
    });
  });

  describe('sendRefundCreated', () => {
    it('should send a refund created event', async () => {
      const refund: Refund = {
        id: 're_123',
        paymentIntentId: 'pi_123',
        amount: 500,
        status: 'pending',
        reason: 'customer_request',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendRefundCreated(refund);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'refund.created',
          timestamp: expect.any(Date),
          data: {
            id: 're_123',
            paymentIntentId: 'pi_123',
            amount: 500,
            status: 'pending',
            reason: 'customer_request',
            createdAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'pi_123'
      );
    });
  });

  describe('sendRefundProcessed', () => {
    it('should send a refund processed event', async () => {
      const refund: Refund = {
        id: 're_123',
        paymentIntentId: 'pi_123',
        amount: 500,
        status: 'processed',
        reason: 'customer_request',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendRefundProcessed(refund);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'refund.processed',
          timestamp: expect.any(Date),
          data: {
            id: 're_123',
            paymentIntentId: 'pi_123',
            amount: 500,
            status: 'processed',
            processedAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'pi_123'
      );
    });
  });

  describe('sendRefundFailed', () => {
    it('should send a refund failed event', async () => {
      const refund: Refund = {
        id: 're_123',
        paymentIntentId: 'pi_123',
        amount: 500,
        status: 'failed',
        reason: 'customer_request',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendRefundFailed(refund);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'refund.failed',
          timestamp: expect.any(Date),
          data: {
            id: 're_123',
            paymentIntentId: 'pi_123',
            amount: 500,
            status: 'failed',
            failureReason: 'unknown',
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'pi_123'
      );
    });
  });

  describe('sendDisputeCreated', () => {
    it('should send a dispute created event', async () => {
      const dispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'pending',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendDisputeCreated(dispute);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'dispute.created',
          timestamp: expect.any(Date),
          data: {
            id: 'dp_123',
            paymentIntentId: 'pi_123',
            amount: undefined,
            status: 'pending',
            reason: 'product_not_received',
            createdAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'pi_123'
      );
    });
  });

  describe('sendDisputeResolved', () => {
    it('should send a dispute resolved event', async () => {
      const dispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'resolved',
        reason: 'product_not_received',
        resolution: 'Refund issued',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendDisputeResolved(dispute);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'dispute.resolved',
          timestamp: expect.any(Date),
          data: {
            id: 'dp_123',
            paymentIntentId: 'pi_123',
            amount: undefined,
            status: 'resolved',
            resolvedAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'pi_123'
      );
    });
  });

  describe('sendDisputeRejected', () => {
    it('should send a dispute rejected event', async () => {
      const dispute: Dispute = {
        id: 'dp_123',
        paymentIntentId: 'pi_123',
        status: 'rejected',
        reason: 'product_not_received',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockKafkaProducer.sendPaymentEvent.mockResolvedValueOnce({});

      await notificationService.sendDisputeRejected(dispute);

      expect(mockKafkaProducer.sendPaymentEvent).toHaveBeenCalledWith(
        'payment-events',
        {
          eventType: 'dispute.rejected',
          timestamp: expect.any(Date),
          data: {
            id: 'dp_123',
            paymentIntentId: 'pi_123',
            amount: undefined,
            status: 'rejected',
            rejectedAt: expect.any(Date),
          },
          metadata: {
            service: 'payments-orchestration'
          }
        },
        'pi_123'
      );
    });
  });
});