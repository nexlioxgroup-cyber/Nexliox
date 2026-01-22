import { Meter, metrics } from '@opentelemetry/api';

export interface MetricsService {
  incrementCounter(name: string, value?: number, attributes?: Record<string, string>): void;
  recordHistogram(name: string, value: number, attributes?: Record<string, string>): void;
  updateGauge(name: string, value: number, attributes?: Record<string, string>): void;
  recordPaymentIntentCreated(amount: number, currency: string): void;
  recordPaymentIntentCaptured(amount: number, currency: string): void;
  recordPaymentIntentFailed(reason: string): void;
  recordPayoutInitiated(amount: number, currency: string, riskLevel: string): void;
  recordPayoutCompleted(amount: number, currency: string): void;
  recordPayoutFailed(reason: string): void;
  recordRefundCreated(amount: number, currency: string, reason: string): void;
  recordRefundProcessed(amount: number, currency: string): void;
  recordRefundFailed(reason: string): void;
  recordDisputeCreated(reason: string): void;
  recordDisputeResolved(): void;
  recordDisputeRejected(): void;
  recordDisputeWon(): void;
  recordDisputeLost(): void;
  recordEscrowCreated(amount: number, currency: string): void;
  recordEscrowReleased(amount: number, currency: string): void;
  recordEscrowRefunded(amount: number, currency: string): void;
  recordLedgerEntryCreated(type: string, amount: number, currency: string): void;
  recordReconciliationJobCompleted(durationMs: number, entryCount: number): void;
  recordAuditLogCleanupCompleted(deletedCount: number): void;
  recordNotificationSent(eventType: string): void;
}

export class MetricsServiceImpl implements MetricsService {
  private readonly meter: Meter;

  constructor() {
    this.meter = metrics.getMeter('payments-orchestration');
  }

  incrementCounter(name: string, value: number = 1, attributes: Record<string, string> = {}): void {
    const counter = this.meter.createCounter(name, {
      description: `Counter for ${name}`,
    });
    counter.add(value, attributes);
  }

  recordHistogram(name: string, value: number, attributes: Record<string, string> = {}): void {
    const histogram = this.meter.createHistogram(name, {
      description: `Histogram for ${name}`,
      unit: 'ms',
    });
    histogram.record(value, attributes);
  }

  updateGauge(name: string, value: number, attributes: Record<string, string> = {}): void {
    const observableGauge = this.meter.createObservableGauge(name, {
      description: `Gauge for ${name}`,
    });
    observableGauge.addCallback((observableResult) => {
      observableResult.observe(value, attributes);
    });
  }

  recordPaymentIntentCreated(amount: number, currency: string): void {
    this.incrementCounter('payment_intent.created', 1, { currency });
    this.recordHistogram('payment_intent.amount', amount, { currency });
  }

  recordPaymentIntentCaptured(amount: number, currency: string): void {
    this.incrementCounter('payment_intent.captured', 1, { currency });
    this.recordHistogram('payment_intent.captured_amount', amount, { currency });
  }

  recordPaymentIntentFailed(reason: string): void {
    this.incrementCounter('payment_intent.failed', 1, { reason });
  }

  recordPayoutInitiated(amount: number, currency: string, riskLevel: string): void {
    this.incrementCounter('payout.initiated', 1, { currency, risk_level: riskLevel });
    this.recordHistogram('payout.amount', amount, { currency, risk_level: riskLevel });
  }

  recordPayoutCompleted(amount: number, currency: string): void {
    this.incrementCounter('payout.completed', 1, { currency });
    this.recordHistogram('payout.completed_amount', amount, { currency });
  }

  recordPayoutFailed(reason: string): void {
    this.incrementCounter('payout.failed', 1, { reason });
  }

  recordRefundCreated(amount: number, currency: string, reason: string): void {
    this.incrementCounter('refund.created', 1, { currency, reason });
    this.recordHistogram('refund.amount', amount, { currency, reason });
  }

  recordRefundProcessed(amount: number, currency: string): void {
    this.incrementCounter('refund.processed', 1, { currency });
    this.recordHistogram('refund.processed_amount', amount, { currency });
  }

  recordRefundFailed(reason: string): void {
    this.incrementCounter('refund.failed', 1, { reason });
  }

  recordDisputeCreated(reason: string): void {
    this.incrementCounter('dispute.created', 1, { reason });
  }

  recordDisputeResolved(): void {
    this.incrementCounter('dispute.resolved', 1);
  }

  recordDisputeRejected(): void {
    this.incrementCounter('dispute.rejected', 1);
  }

  recordDisputeWon(): void {
    this.incrementCounter('dispute.won', 1);
  }

  recordDisputeLost(): void {
    this.incrementCounter('dispute.lost', 1);
  }

  recordEscrowCreated(amount: number, currency: string): void {
    this.incrementCounter('escrow.created', 1, { currency });
    this.recordHistogram('escrow.amount', amount, { currency });
  }

  recordEscrowReleased(amount: number, currency: string): void {
    this.incrementCounter('escrow.released', 1, { currency });
    this.recordHistogram('escrow.released_amount', amount, { currency });
  }

  recordEscrowRefunded(amount: number, currency: string): void {
    this.incrementCounter('escrow.refunded', 1, { currency });
    this.recordHistogram('escrow.refunded_amount', amount, { currency });
  }

  recordLedgerEntryCreated(type: string, amount: number, currency: string): void {
    this.incrementCounter('ledger_entry.created', 1, { type, currency });
    this.recordHistogram('ledger_entry.amount', amount, { type, currency });
  }

  recordReconciliationJobCompleted(durationMs: number, entryCount: number): void {
    this.recordHistogram('reconciliation_job.duration', durationMs);
    this.incrementCounter('reconciliation_job.completed', 1);
    this.incrementCounter('reconciliation_job.entries_processed', entryCount);
  }

  recordAuditLogCleanupCompleted(deletedCount: number): void {
    this.incrementCounter('audit_log.cleanup.completed', 1);
    this.incrementCounter('audit_log.cleanup.deleted_entries', deletedCount);
  }

  recordNotificationSent(eventType: string): void {
    this.incrementCounter('notification.sent', 1, { event_type: eventType });
  }
}