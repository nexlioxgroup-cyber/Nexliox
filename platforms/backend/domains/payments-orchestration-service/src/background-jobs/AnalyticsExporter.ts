import { AnalyticsServiceImpl } from '@application/services/AnalyticsServiceImpl';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';
import { PayoutRepository } from '@domain/repositories/PayoutRepository';
import { RefundRepository } from '@domain/repositories/RefundRepository';
import { PaymentIntent } from '@domain/models/PaymentIntent';
import { Payout } from '@domain/models/Payout';
import { Refund } from '@domain/models/Refund';

export class AnalyticsExporter {
  private readonly analyticsService: AnalyticsServiceImpl;
  private readonly paymentIntentRepository: PaymentIntentRepository;
  private readonly payoutRepository: PayoutRepository;
  private readonly refundRepository: RefundRepository;
  private exportInterval: NodeJS.Timeout | null = null;

  constructor(
    analyticsService: AnalyticsServiceImpl,
    paymentIntentRepository: PaymentIntentRepository,
    payoutRepository: PayoutRepository,
    refundRepository: RefundRepository
  ) {
    this.analyticsService = analyticsService;
    this.paymentIntentRepository = paymentIntentRepository;
    this.payoutRepository = payoutRepository;
    this.refundRepository = refundRepository;
  }

  /**
   * Start exporting analytics data to ClickHouse
   * @param intervalMs Export interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.exportInterval) {
      console.warn('Analytics Exporter is already running');
      return;
    }

    console.log(`Starting Analytics Exporter with interval ${intervalMs}ms`);
    
    this.exportInterval = setInterval(async () => {
      try {
        await this.exportAnalyticsData();
      } catch (error) {
        console.error('Error exporting analytics data', error);
      }
    }, intervalMs);
  }

  /**
   * Stop exporting analytics data
   */
  stop(): void {
    if (this.exportInterval) {
      clearInterval(this.exportInterval);
      this.exportInterval = null;
      console.log('Analytics Exporter stopped');
    }
  }

  /**
   * Export analytics data to ClickHouse
   */
  private async exportAnalyticsData(): Promise<void> {
    console.debug('Exporting analytics data to ClickHouse');
    
    try {
      // Export recent payment intents
      await this.exportRecentPaymentIntents();
      
      // Export recent payouts
      await this.exportRecentPayouts();
      
      // Export recent refunds
      await this.exportRecentRefunds();
      
      console.debug('Analytics data export completed');
    } catch (error) {
      console.error('Error during analytics data export:', error);
      throw error;
    }
  }

  /**
   * Export recent payment intents to ClickHouse
   */
  private async exportRecentPaymentIntents(): Promise<void> {
    console.debug('Exporting recent payment intents to ClickHouse');
    
    try {
      // In a real implementation, you would fetch recent payment intents
      // For now, we'll use a placeholder implementation
      const recentPaymentIntents: PaymentIntent[] = [] as PaymentIntent[];
      
      if (recentPaymentIntents.length > 0) {
        const events = this.analyticsService.convertPaymentIntentsToEvents(recentPaymentIntents);
        await this.analyticsService.exportPaymentEvents(events);
      }
      
      console.debug('Payment intents export completed');
    } catch (error) {
      console.error('Error exporting payment intents:', error);
      throw error;
    }
  }

  /**
   * Export recent payouts to ClickHouse
   */
  private async exportRecentPayouts(): Promise<void> {
    console.debug('Exporting recent payouts to ClickHouse');
    
    try {
      // In a real implementation, you would fetch recent payouts
      // For now, we'll use a placeholder implementation
      const recentPayouts: Payout[] = [] as Payout[];
      
      if (recentPayouts.length > 0) {
        const events = this.analyticsService.convertPayoutsToEvents(recentPayouts);
        await this.analyticsService.exportPaymentEvents(events);
      }
      
      console.debug('Payouts export completed');
    } catch (error) {
      console.error('Error exporting payouts:', error);
      throw error;
    }
  }

  /**
   * Export recent refunds to ClickHouse
   */
  private async exportRecentRefunds(): Promise<void> {
    console.debug('Exporting recent refunds to ClickHouse');
    
    try {
      // In a real implementation, you would fetch recent refunds
      // For now, we'll use a placeholder implementation
      const recentRefunds: Refund[] = [] as Refund[];
      
      if (recentRefunds.length > 0) {
        const events = this.analyticsService.convertRefundsToEvents(recentRefunds);
        await this.analyticsService.exportPaymentEvents(events);
      }
      
      console.debug('Refunds export completed');
    } catch (error) {
      console.error('Error exporting refunds:', error);
      throw error;
    }
  }
}