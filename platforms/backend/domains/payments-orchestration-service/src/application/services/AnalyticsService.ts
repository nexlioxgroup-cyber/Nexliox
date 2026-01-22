import { ClickHouseClient, PaymentEvent, PaymentAggregate } from '@infrastructure/services/ClickHouseClient';
import { PaymentIntent } from '@domain/models/PaymentIntent';
import { Payout } from '@domain/models/Payout';
import { Refund } from '@domain/models/Refund';

// Export the types so they can be imported by the implementation
export type { PaymentEvent, PaymentAggregate };

export interface AnalyticsService {
  /**
   * Export payment events to ClickHouse for real-time analytics
   * @param events The payment events to export
   */
  exportPaymentEvents(events: PaymentEvent[]): Promise<void>;

  /**
   * Export payment aggregates to ClickHouse for reporting
   * @param aggregates The payment aggregates to export
   */
  exportPaymentAggregates(aggregates: PaymentAggregate[]): Promise<void>;

  /**
   * Convert payment intents to payment events
   * @param paymentIntents The payment intents to convert
   * @returns Payment events ready for export
   */
  convertPaymentIntentsToEvents(paymentIntents: PaymentIntent[]): PaymentEvent[];

  /**
   * Convert payouts to payment events
   * @param payouts The payouts to convert
   * @returns Payment events ready for export
   */
  convertPayoutsToEvents(payouts: Payout[]): PaymentEvent[];

  /**
   * Convert refunds to payment events
   * @param refunds The refunds to convert
   * @returns Payment events ready for export
   */
  convertRefundsToEvents(refunds: Refund[]): PaymentEvent[];

  /**
   * Start the background export process
   * @param intervalMs Export interval in milliseconds
   */
  startBackgroundExport(intervalMs?: number): void;

  /**
   * Stop the background export process
   */
  stopBackgroundExport(): void;
}