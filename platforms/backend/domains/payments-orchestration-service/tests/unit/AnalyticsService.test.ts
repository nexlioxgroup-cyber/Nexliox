import { AnalyticsServiceImpl } from '../../src/application/services/AnalyticsServiceImpl';
import { ClickHouseClient, PaymentEvent, PaymentAggregate } from '../../src/infrastructure/services/ClickHouseClient';

describe('AnalyticsServiceImpl', () => {
  let analyticsService: AnalyticsServiceImpl;
  let mockClickHouseClient: jest.Mocked<ClickHouseClient>;

  beforeEach(() => {
    // Create mock ClickHouse client
    mockClickHouseClient = {
      insertPaymentEvents: jest.fn(),
      insertPaymentAggregates: jest.fn(),
      query: jest.fn(),
    } as any;

    analyticsService = new AnalyticsServiceImpl(mockClickHouseClient);
  });

  describe('exportPaymentEvents', () => {
    it('should export payment events to ClickHouse', async () => {
      const events: PaymentEvent[] = [
        {
          event_ts: new Date(),
          payment_intent_id: 'pi_123',
          user_id: 'user_123',
          event_type: 'payment_intent_created',
          amount: 1000,
          currency: 'usd',
          status: 'pending',
          metadata_json: '{}'
        }
      ];

      mockClickHouseClient.insertPaymentEvents.mockResolvedValue();

      await analyticsService.exportPaymentEvents(events);

      expect(mockClickHouseClient.insertPaymentEvents).toHaveBeenCalledWith(events);
    });

    it('should not export empty events array', async () => {
      await analyticsService.exportPaymentEvents([]);

      expect(mockClickHouseClient.insertPaymentEvents).not.toHaveBeenCalled();
    });
  });

  describe('exportPaymentAggregates', () => {
    it('should export payment aggregates to ClickHouse', async () => {
      const aggregates: PaymentAggregate[] = [
        {
          date: new Date(),
          user_id: 'user_123',
          total_payments: 5,
          total_payment_amount: 5000,
          total_refunds: 1,
          total_refund_amount: 1000,
          total_payouts: 2,
          total_payout_amount: 3000,
          success_rate: 0.8
        }
      ];

      mockClickHouseClient.insertPaymentAggregates.mockResolvedValue();

      await analyticsService.exportPaymentAggregates(aggregates);

      expect(mockClickHouseClient.insertPaymentAggregates).toHaveBeenCalledWith(aggregates);
    });

    it('should not export empty aggregates array', async () => {
      await analyticsService.exportPaymentAggregates([]);

      expect(mockClickHouseClient.insertPaymentAggregates).not.toHaveBeenCalled();
    });
  });

  describe('convertPaymentIntentsToEvents', () => {
    it('should convert payment intents to payment events', () => {
      const paymentIntents = [
        {
          id: 'pi_123',
          methodToken: 'pm_123',
          payerId: 'user_123',
          amount: 1000,
          currency: 'usd',
          status: 'pending' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const events = analyticsService.convertPaymentIntentsToEvents(paymentIntents);

      expect(events).toHaveLength(1);
      expect(events[0].payment_intent_id).toBe('pi_123');
      expect(events[0].user_id).toBe('user_123');
      expect(events[0].event_type).toBe('payment_intent_created');
      expect(events[0].amount).toBe(1000);
      expect(events[0].currency).toBe('usd');
      expect(events[0].status).toBe('pending');
    });
  });

  describe('convertPayoutsToEvents', () => {
    it('should convert payouts to payment events', () => {
      const payouts = [
        {
          id: 'po_123',
          userId: 'user_123',
          payoutRef: 'payout_ref_123',
          status: 'pending' as const,
          scheduledAt: new Date(),
          completedAt: undefined,
          amount: 1000,
          currency: 'usd',
          riskLevel: 'low' as const,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const events = analyticsService.convertPayoutsToEvents(payouts);

      expect(events).toHaveLength(1);
      expect(events[0].payment_intent_id).toBe('po_123');
      expect(events[0].user_id).toBe('user_123');
      expect(events[0].event_type).toBe('payout_initiated');
      expect(events[0].amount).toBe(1000);
      expect(events[0].currency).toBe('usd');
      expect(events[0].status).toBe('pending');
    });
  });

  describe('convertRefundsToEvents', () => {
    it('should convert refunds to payment events', () => {
      const refunds = [
        {
          id: 're_123',
          paymentIntentId: 'pi_123',
          amount: 500,
          status: 'pending' as const,
          reason: 'customer_request',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const events = analyticsService.convertRefundsToEvents(refunds);

      expect(events).toHaveLength(1);
      expect(events[0].payment_intent_id).toBe('pi_123');
      expect(events[0].event_type).toBe('refund_created');
      expect(events[0].amount).toBe(500);
      expect(events[0].status).toBe('pending');
    });
  });
});