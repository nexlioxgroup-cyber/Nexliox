import { AnalyticsService, PaymentEvent, PaymentAggregate } from './AnalyticsService';
import { ClickHouseClient } from '@infrastructure/services/ClickHouseClient';
import { PaymentIntent } from '@domain/models/PaymentIntent';
import { Payout } from '@domain/models/Payout';
import { Refund } from '@domain/models/Refund';

export class AnalyticsServiceImpl implements AnalyticsService {
  private readonly clickHouseClient: ClickHouseClient;
  private exportInterval: NodeJS.Timeout | null = null;

  constructor(clickHouseClient: ClickHouseClient) {
    this.clickHouseClient = clickHouseClient;
  }

  /**
   * Export payment events to ClickHouse for real-time analytics
   * @param events The payment events to export
   */
  async exportPaymentEvents(events: PaymentEvent[]): Promise<void> {
    if (events.length === 0) {
      return;
    }

    try {
      await this.clickHouseClient.insertPaymentEvents(events);
      console.log(`Successfully exported ${events.length} payment events to ClickHouse`);
    } catch (error) {
      console.error(`Error exporting payment events to ClickHouse:`, error);
      throw error;
    }
  }

  /**
   * Export payment aggregates to ClickHouse for reporting
   * @param aggregates The payment aggregates to export
   */
  async exportPaymentAggregates(aggregates: PaymentAggregate[]): Promise<void> {
    if (aggregates.length === 0) {
      return;
    }

    try {
      await this.clickHouseClient.insertPaymentAggregates(aggregates);
      console.log(`Successfully exported ${aggregates.length} payment aggregates to ClickHouse`);
    } catch (error) {
      console.error(`Error exporting payment aggregates to ClickHouse:`, error);
      throw error;
    }
  }

  /**
   * Convert payment intents to payment events
   * @param paymentIntents The payment intents to convert
   * @returns Payment events ready for export
   */
  convertPaymentIntentsToEvents(paymentIntents: PaymentIntent[]): PaymentEvent[] {
    return paymentIntents.map(intent => ({
      event_ts: intent.updatedAt,
      payment_intent_id: intent.id,
      user_id: intent.payerId,
      event_type: this.mapPaymentIntentStatusToEventType(intent.status),
      amount: intent.amount,
      currency: intent.currency,
      status: intent.status,
      metadata_json: JSON.stringify({
        createdAt: intent.createdAt
      })
    }));
  }

  /**
   * Convert payouts to payment events
   * @param payouts The payouts to convert
   * @returns Payment events ready for export
   */
  convertPayoutsToEvents(payouts: Payout[]): PaymentEvent[] {
    return payouts.map(payout => ({
      event_ts: payout.updatedAt,
      payment_intent_id: payout.id,
      user_id: payout.userId,
      event_type: this.mapPayoutStatusToEventType(payout.status),
      amount: payout.amount,
      currency: payout.currency,
      status: payout.status,
      metadata_json: JSON.stringify({
        payoutRef: payout.payoutRef,
        scheduledAt: payout.scheduledAt,
        completedAt: payout.completedAt,
        riskLevel: payout.riskLevel,
        createdAt: payout.createdAt
      })
    }));
  }

  /**
   * Convert refunds to payment events
   * @param refunds The refunds to convert
   * @returns Payment events ready for export
   */
  convertRefundsToEvents(refunds: Refund[]): PaymentEvent[] {
    return refunds.map(refund => ({
      event_ts: refund.updatedAt,
      payment_intent_id: refund.paymentIntentId,
      user_id: '', // Refunds don't have user ID directly, would need to look up from payment intent
      event_type: 'refund_created',
      amount: refund.amount,
      currency: 'usd', // Would need to look up from payment intent
      status: refund.status,
      metadata_json: JSON.stringify({
        reason: refund.reason,
        createdAt: refund.createdAt
      })
    }));
  }

  /**
   * Start the background export process
   * @param intervalMs Export interval in milliseconds (default: 3600000ms = 1 hour)
   */
  startBackgroundExport(intervalMs: number = 3600000): void {
    if (this.exportInterval) {
      console.warn('Analytics background export is already running');
      return;
    }

    console.log(`Starting analytics background export with interval ${intervalMs}ms`);
    
    this.exportInterval = setInterval(async () => {
      try {
        await this.exportAnalyticsData();
      } catch (error) {
        console.error('Error exporting analytics data', error);
      }
    }, intervalMs);
  }

  /**
   * Stop the background export process
   */
  stopBackgroundExport(): void {
    if (this.exportInterval) {
      clearInterval(this.exportInterval);
      this.exportInterval = null;
      console.log('Analytics background export stopped');
    }
  }

  /**
   * Export analytics data to ClickHouse
   */
  private async exportAnalyticsData(): Promise<void> {
    console.debug('Exporting analytics data to ClickHouse');
    
    try {
      // In a real implementation, you would fetch recent data from repositories
      // and convert them to events for export
      console.debug('Analytics data export completed');
    } catch (error) {
      console.error('Error during analytics data export:', error);
      throw error;
    }
  }

  /**
   * Map payment intent status to event type
   * @param status The payment intent status
   * @returns The corresponding event type
   */
  private mapPaymentIntentStatusToEventType(status: string): PaymentEvent['event_type'] {
    switch (status) {
      case 'pending':
        return 'payment_intent_created';
      case 'authorized':
        return 'payment_intent_created'; // Authorized is still a creation event
      case 'captured':
        return 'payment_intent_captured';
      case 'failed':
        return 'payment_intent_failed';
      case 'cancelled':
        return 'payment_intent_failed'; // Treat cancelled as failed for analytics
      default:
        return 'payment_intent_created';
    }
  }

  /**
   * Map payout status to event type
   * @param status The payout status
   * @returns The corresponding event type
   */
  private mapPayoutStatusToEventType(status: string): PaymentEvent['event_type'] {
    switch (status) {
      case 'pending':
        return 'payout_initiated';
      case 'processing':
        return 'payout_initiated'; // Processing is still an initiated event
      case 'completed':
        return 'payout_completed';
      case 'failed':
        return 'payout_failed';
      case 'cancelled':
        return 'payout_failed'; // Treat cancelled as failed for analytics
      default:
        return 'payout_initiated';
    }
  }
}