import { MetricsServiceImpl } from '../../src/infrastructure/services/MetricsService';

// Mock the OpenTelemetry metrics API
jest.mock('@opentelemetry/api', () => {
  const mockCounter = {
    add: jest.fn(),
  };

  const mockHistogram = {
    record: jest.fn(),
  };

  const mockObservableGauge = {
    addCallback: jest.fn(),
  };

  const mockMeter = {
    createCounter: jest.fn(() => mockCounter),
    createHistogram: jest.fn(() => mockHistogram),
    createObservableGauge: jest.fn(() => mockObservableGauge),
  };

  return {
    metrics: {
      getMeter: jest.fn(() => mockMeter),
    },
  };
});

describe('MetricsServiceImpl', () => {
  let metricsService: MetricsServiceImpl;
  let mockMeter: any;
  let mockCounter: any;
  let mockHistogram: any;
  let mockObservableGauge: any;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of MetricsServiceImpl
    metricsService = new MetricsServiceImpl();
    
    // Get the mock meter instance
    mockMeter = (metricsService as any).meter;
    
    // Setup mock return values
    mockCounter = { add: jest.fn() };
    mockHistogram = { record: jest.fn() };
    mockObservableGauge = { addCallback: jest.fn() };
    
    mockMeter.createCounter.mockReturnValue(mockCounter);
    mockMeter.createHistogram.mockReturnValue(mockHistogram);
    mockMeter.createObservableGauge.mockReturnValue(mockObservableGauge);
  });

  describe('incrementCounter', () => {
    it('should increment a counter with default value', () => {
      metricsService.incrementCounter('test.counter');

      expect(mockMeter.createCounter).toHaveBeenCalledWith('test.counter', {
        description: 'Counter for test.counter',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
    });

    it('should increment a counter with custom value', () => {
      metricsService.incrementCounter('test.counter', 5);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('test.counter', {
        description: 'Counter for test.counter',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(5, {});
    });

    it('should increment a counter with attributes', () => {
      const attributes = { service: 'test', version: '1.0' };
      metricsService.incrementCounter('test.counter', 1, attributes);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('test.counter', {
        description: 'Counter for test.counter',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, attributes);
    });
  });

  describe('recordHistogram', () => {
    it('should record a histogram value', () => {
      const value = 100;
      metricsService.recordHistogram('test.histogram', value);

      expect(mockMeter.createHistogram).toHaveBeenCalledWith('test.histogram', {
        description: 'Histogram for test.histogram',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(value, {});
    });

    it('should record a histogram value with attributes', () => {
      const value = 100;
      const attributes = { service: 'test', version: '1.0' };
      metricsService.recordHistogram('test.histogram', value, attributes);

      expect(mockMeter.createHistogram).toHaveBeenCalledWith('test.histogram', {
        description: 'Histogram for test.histogram',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(value, attributes);
    });
  });

  describe('updateGauge', () => {
    it('should update a gauge value', () => {
      const value = 42;
      metricsService.updateGauge('test.gauge', value);

      expect(mockMeter.createObservableGauge).toHaveBeenCalledWith('test.gauge', {
        description: 'Gauge for test.gauge',
      });
      expect(mockObservableGauge.addCallback).toHaveBeenCalled();
    });

    it('should update a gauge value with attributes', () => {
      const value = 42;
      const attributes = { service: 'test', version: '1.0' };
      metricsService.updateGauge('test.gauge', value, attributes);

      expect(mockMeter.createObservableGauge).toHaveBeenCalledWith('test.gauge', {
        description: 'Gauge for test.gauge',
      });
      expect(mockObservableGauge.addCallback).toHaveBeenCalled();
    });
  });

  describe('recordPaymentIntentCreated', () => {
    it('should record payment intent created metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordPaymentIntentCreated(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('payment_intent.created', {
        description: 'Counter for payment_intent.created',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('payment_intent.amount', {
        description: 'Histogram for payment_intent.amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordPaymentIntentCaptured', () => {
    it('should record payment intent captured metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordPaymentIntentCaptured(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('payment_intent.captured', {
        description: 'Counter for payment_intent.captured',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('payment_intent.captured_amount', {
        description: 'Histogram for payment_intent.captured_amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordPaymentIntentFailed', () => {
    it('should record payment intent failed metrics', () => {
      const reason = 'insufficient_funds';
      
      metricsService.recordPaymentIntentFailed(reason);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('payment_intent.failed', {
        description: 'Counter for payment_intent.failed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { reason });
    });
  });

  describe('recordPayoutInitiated', () => {
    it('should record payout initiated metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      const riskLevel = 'low';
      
      metricsService.recordPayoutInitiated(amount, currency, riskLevel);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('payout.initiated', {
        description: 'Counter for payout.initiated',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency, risk_level: riskLevel });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('payout.amount', {
        description: 'Histogram for payout.amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency, risk_level: riskLevel });
    });
  });

  describe('recordPayoutCompleted', () => {
    it('should record payout completed metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordPayoutCompleted(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('payout.completed', {
        description: 'Counter for payout.completed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('payout.completed_amount', {
        description: 'Histogram for payout.completed_amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordPayoutFailed', () => {
    it('should record payout failed metrics', () => {
      const reason = 'bank_account_closed';
      
      metricsService.recordPayoutFailed(reason);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('payout.failed', {
        description: 'Counter for payout.failed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { reason });
    });
  });

  describe('recordRefundCreated', () => {
    it('should record refund created metrics', () => {
      const amount = 500;
      const currency = 'usd';
      const reason = 'customer_request';
      
      metricsService.recordRefundCreated(amount, currency, reason);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('refund.created', {
        description: 'Counter for refund.created',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency, reason });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('refund.amount', {
        description: 'Histogram for refund.amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency, reason });
    });
  });

  describe('recordRefundProcessed', () => {
    it('should record refund processed metrics', () => {
      const amount = 500;
      const currency = 'usd';
      
      metricsService.recordRefundProcessed(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('refund.processed', {
        description: 'Counter for refund.processed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('refund.processed_amount', {
        description: 'Histogram for refund.processed_amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordRefundFailed', () => {
    it('should record refund failed metrics', () => {
      const reason = 'insufficient_funds';
      
      metricsService.recordRefundFailed(reason);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('refund.failed', {
        description: 'Counter for refund.failed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { reason });
    });
  });

  describe('recordDisputeCreated', () => {
    it('should record dispute created metrics', () => {
      const reason = 'product_not_received';
      
      metricsService.recordDisputeCreated(reason);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('dispute.created', {
        description: 'Counter for dispute.created',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { reason });
    });
  });

  describe('recordDisputeResolved', () => {
    it('should record dispute resolved metrics', () => {
      metricsService.recordDisputeResolved();

      expect(mockMeter.createCounter).toHaveBeenCalledWith('dispute.resolved', {
        description: 'Counter for dispute.resolved',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
    });
  });

  describe('recordDisputeRejected', () => {
    it('should record dispute rejected metrics', () => {
      metricsService.recordDisputeRejected();

      expect(mockMeter.createCounter).toHaveBeenCalledWith('dispute.rejected', {
        description: 'Counter for dispute.rejected',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
    });
  });

  describe('recordDisputeWon', () => {
    it('should record dispute won metrics', () => {
      metricsService.recordDisputeWon();

      expect(mockMeter.createCounter).toHaveBeenCalledWith('dispute.won', {
        description: 'Counter for dispute.won',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
    });
  });

  describe('recordDisputeLost', () => {
    it('should record dispute lost metrics', () => {
      metricsService.recordDisputeLost();

      expect(mockMeter.createCounter).toHaveBeenCalledWith('dispute.lost', {
        description: 'Counter for dispute.lost',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
    });
  });

  describe('recordEscrowCreated', () => {
    it('should record escrow created metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordEscrowCreated(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('escrow.created', {
        description: 'Counter for escrow.created',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('escrow.amount', {
        description: 'Histogram for escrow.amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordEscrowReleased', () => {
    it('should record escrow released metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordEscrowReleased(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('escrow.released', {
        description: 'Counter for escrow.released',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('escrow.released_amount', {
        description: 'Histogram for escrow.released_amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordEscrowRefunded', () => {
    it('should record escrow refunded metrics', () => {
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordEscrowRefunded(amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('escrow.refunded', {
        description: 'Counter for escrow.refunded',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('escrow.refunded_amount', {
        description: 'Histogram for escrow.refunded_amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { currency });
    });
  });

  describe('recordLedgerEntryCreated', () => {
    it('should record ledger entry created metrics', () => {
      const type = 'payment';
      const amount = 1000;
      const currency = 'usd';
      
      metricsService.recordLedgerEntryCreated(type, amount, currency);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('ledger_entry.created', {
        description: 'Counter for ledger_entry.created',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { type, currency });
      
      expect(mockMeter.createHistogram).toHaveBeenCalledWith('ledger_entry.amount', {
        description: 'Histogram for ledger_entry.amount',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(amount, { type, currency });
    });
  });

  describe('recordReconciliationJobCompleted', () => {
    it('should record reconciliation job completed metrics', () => {
      const durationMs = 1500;
      const entryCount = 42;
      
      metricsService.recordReconciliationJobCompleted(durationMs, entryCount);

      expect(mockMeter.createHistogram).toHaveBeenCalledWith('reconciliation_job.duration', {
        description: 'Histogram for reconciliation_job.duration',
        unit: 'ms',
      });
      expect(mockHistogram.record).toHaveBeenCalledWith(durationMs, {});
      
      expect(mockMeter.createCounter).toHaveBeenCalledWith('reconciliation_job.completed', {
        description: 'Counter for reconciliation_job.completed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
      
      expect(mockMeter.createCounter).toHaveBeenCalledWith('reconciliation_job.entries_processed', {
        description: 'Counter for reconciliation_job.entries_processed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(entryCount, {});
    });
  });

  describe('recordAuditLogCleanupCompleted', () => {
    it('should record audit log cleanup completed metrics', () => {
      const deletedCount = 10;
      
      metricsService.recordAuditLogCleanupCompleted(deletedCount);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('audit_log.cleanup.completed', {
        description: 'Counter for audit_log.cleanup.completed',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, {});
      
      expect(mockMeter.createCounter).toHaveBeenCalledWith('audit_log.cleanup.deleted_entries', {
        description: 'Counter for audit_log.cleanup.deleted_entries',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(deletedCount, {});
    });
  });

  describe('recordNotificationSent', () => {
    it('should record notification sent metrics', () => {
      const eventType = 'payment_intent.created';
      
      metricsService.recordNotificationSent(eventType);

      expect(mockMeter.createCounter).toHaveBeenCalledWith('notification.sent', {
        description: 'Counter for notification.sent',
      });
      expect(mockCounter.add).toHaveBeenCalledWith(1, { event_type: eventType });
    });
  });
});