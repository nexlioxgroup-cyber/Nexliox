import { MetricsService } from '@infrastructure/services/MetricsService';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';
import { PayoutRepository } from '@domain/repositories/PayoutRepository';
import { RefundRepository } from '@domain/repositories/RefundRepository';
import { DisputeRepository } from '@domain/repositories/DisputeRepository';
import { EscrowRepository } from '@domain/repositories/EscrowRepository';
import { LedgerEntryRepository } from '@domain/repositories/LedgerEntryRepository';

export class MetricsCollector {
  private readonly metricsService: MetricsService;
  private readonly paymentIntentRepository: PaymentIntentRepository;
  private readonly payoutRepository: PayoutRepository;
  private readonly refundRepository: RefundRepository;
  private readonly disputeRepository: DisputeRepository;
  private readonly escrowRepository: EscrowRepository;
  private readonly ledgerEntryRepository: LedgerEntryRepository;
  private metricsInterval: NodeJS.Timeout | null = null;

  constructor(
    metricsService: MetricsService,
    paymentIntentRepository: PaymentIntentRepository,
    payoutRepository: PayoutRepository,
    refundRepository: RefundRepository,
    disputeRepository: DisputeRepository,
    escrowRepository: EscrowRepository,
    ledgerEntryRepository: LedgerEntryRepository
  ) {
    this.metricsService = metricsService;
    this.paymentIntentRepository = paymentIntentRepository;
    this.payoutRepository = payoutRepository;
    this.refundRepository = refundRepository;
    this.disputeRepository = disputeRepository;
    this.escrowRepository = escrowRepository;
    this.ledgerEntryRepository = ledgerEntryRepository;
  }

  /**
   * Start the metrics collector
   * @param intervalMs Collection interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.metricsInterval) {
      console.warn('Metrics Collector is already running');
      return;
    }

    console.log(`Starting Metrics Collector with interval ${intervalMs}ms`);
    
    this.metricsInterval = setInterval(async () => {
      try {
        await this.collectMetrics();
      } catch (error) {
        console.error('Error collecting metrics', error);
      }
    }, intervalMs);
  }

  /**
   * Stop the metrics collector
   */
  stop(): void {
    if (this.metricsInterval) {
      clearInterval(this.metricsInterval);
      this.metricsInterval = null;
      console.log('Metrics Collector stopped');
    }
  }

  /**
   * Collect metrics from all repositories
   */
  private async collectMetrics(): Promise<void> {
    console.debug('Collecting system metrics');
    
    try {
      // Collect payment intent metrics
      await this.collectPaymentIntentMetrics();
      
      // Collect payout metrics
      await this.collectPayoutMetrics();
      
      // Collect refund metrics
      await this.collectRefundMetrics();
      
      // Collect dispute metrics
      await this.collectDisputeMetrics();
      
      // Collect escrow metrics
      await this.collectEscrowMetrics();
      
      // Collect ledger metrics
      await this.collectLedgerMetrics();
      
      console.debug('System metrics collection completed');
    } catch (error) {
      console.error('Error during metrics collection:', error);
      throw error;
    }
  }

  /**
   * Collect payment intent metrics
   */
  private async collectPaymentIntentMetrics(): Promise<void> {
    console.debug('Collecting payment intent metrics');
    
    try {
      // Count payment intents by status
      const pendingIntents = await this.paymentIntentRepository.findByStatus('pending');
      const capturedIntents = await this.paymentIntentRepository.findByStatus('captured');
      const failedIntents = await this.paymentIntentRepository.findByStatus('failed');
      
      this.metricsService.updateGauge('payment_intents.pending', pendingIntents.length);
      this.metricsService.updateGauge('payment_intents.captured', capturedIntents.length);
      this.metricsService.updateGauge('payment_intents.failed', failedIntents.length);
      
      console.debug(`Collected payment intent metrics: ${pendingIntents.length} pending, ${capturedIntents.length} captured, ${failedIntents.length} failed`);
    } catch (error) {
      console.error('Error collecting payment intent metrics:', error);
      throw error;
    }
  }

  /**
   * Collect payout metrics
   */
  private async collectPayoutMetrics(): Promise<void> {
    console.debug('Collecting payout metrics');
    
    try {
      // Count payouts by status
      const pendingPayouts = await this.payoutRepository.findByStatus('pending');
      const processingPayouts = await this.payoutRepository.findByStatus('processing');
      const completedPayouts = await this.payoutRepository.findByStatus('completed');
      const failedPayouts = await this.payoutRepository.findByStatus('failed');
      
      this.metricsService.updateGauge('payouts.pending', pendingPayouts.length);
      this.metricsService.updateGauge('payouts.processing', processingPayouts.length);
      this.metricsService.updateGauge('payouts.completed', completedPayouts.length);
      this.metricsService.updateGauge('payouts.failed', failedPayouts.length);
      
      console.debug(`Collected payout metrics: ${pendingPayouts.length} pending, ${processingPayouts.length} processing, ${completedPayouts.length} completed, ${failedPayouts.length} failed`);
    } catch (error) {
      console.error('Error collecting payout metrics:', error);
      throw error;
    }
  }

  /**
   * Collect refund metrics
   */
  private async collectRefundMetrics(): Promise<void> {
    console.debug('Collecting refund metrics');
    
    try {
      // Count refunds by status
      const pendingRefunds = await this.refundRepository.findByStatus('pending');
      const processedRefunds = await this.refundRepository.findByStatus('processed');
      const failedRefunds = await this.refundRepository.findByStatus('failed');
      
      this.metricsService.updateGauge('refunds.pending', pendingRefunds.length);
      this.metricsService.updateGauge('refunds.processed', processedRefunds.length);
      this.metricsService.updateGauge('refunds.failed', failedRefunds.length);
      
      console.debug(`Collected refund metrics: ${pendingRefunds.length} pending, ${processedRefunds.length} processed, ${failedRefunds.length} failed`);
    } catch (error) {
      console.error('Error collecting refund metrics:', error);
      throw error;
    }
  }

  /**
   * Collect dispute metrics
   */
  private async collectDisputeMetrics(): Promise<void> {
    console.debug('Collecting dispute metrics');
    
    try {
      // Count disputes by status
      const pendingDisputes = await this.disputeRepository.findByStatus('pending');
      const wonDisputes = await this.disputeRepository.findByStatus('won');
      const lostDisputes = await this.disputeRepository.findByStatus('lost');
      const resolvedDisputes = await this.disputeRepository.findByStatus('resolved');
      const rejectedDisputes = await this.disputeRepository.findByStatus('rejected');
      
      this.metricsService.updateGauge('disputes.pending', pendingDisputes.length);
      this.metricsService.updateGauge('disputes.won', wonDisputes.length);
      this.metricsService.updateGauge('disputes.lost', lostDisputes.length);
      this.metricsService.updateGauge('disputes.resolved', resolvedDisputes.length);
      this.metricsService.updateGauge('disputes.rejected', rejectedDisputes.length);
      
      console.debug(`Collected dispute metrics: ${pendingDisputes.length} pending, ${wonDisputes.length} won, ${lostDisputes.length} lost, ${resolvedDisputes.length} resolved, ${rejectedDisputes.length} rejected`);
    } catch (error) {
      console.error('Error collecting dispute metrics:', error);
      throw error;
    }
  }

  /**
   * Collect escrow metrics
   */
  private async collectEscrowMetrics(): Promise<void> {
    console.debug('Collecting escrow metrics');
    
    try {
      // Note: This is a simplified implementation. In a real system, you would have methods
      // to query escrows by status in the repository.
      console.debug('Escrow metrics collection completed (placeholder)');
    } catch (error) {
      console.error('Error collecting escrow metrics:', error);
      throw error;
    }
  }

  /**
   * Collect ledger metrics
   */
  private async collectLedgerMetrics(): Promise<void> {
    console.debug('Collecting ledger metrics');
    
    try {
      // Note: This is a simplified implementation. In a real system, you would have methods
      // to query ledger entries by type or date range in the repository.
      console.debug('Ledger metrics collection completed (placeholder)');
    } catch (error) {
      console.error('Error collecting ledger metrics:', error);
      throw error;
    }
  }
}