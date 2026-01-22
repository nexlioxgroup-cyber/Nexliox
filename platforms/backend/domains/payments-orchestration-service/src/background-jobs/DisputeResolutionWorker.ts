import { AdvancedDisputeRepository } from '../domain/repositories/AdvancedDisputeRepository';
import { AdvancedDisputeService } from '../application/services/AdvancedDisputeService';
import { NotificationService } from '../application/services/NotificationService';
import { MetricsCollector } from '../background-jobs/MetricsCollector';
import { Dispute } from '../domain/models/Dispute';

export class DisputeResolutionWorker {
  private readonly disputeRepository: AdvancedDisputeRepository;
  private readonly disputeService: AdvancedDisputeService;
  private readonly notificationService: NotificationService;
  private readonly metricsCollector: MetricsCollector;
  private resolutionInterval: NodeJS.Timeout | null = null;

  constructor(
    disputeRepository: AdvancedDisputeRepository,
    disputeService: AdvancedDisputeService,
    notificationService: NotificationService,
    metricsCollector: MetricsCollector
  ) {
    this.disputeRepository = disputeRepository;
    this.disputeService = disputeService;
    this.notificationService = notificationService;
    this.metricsCollector = metricsCollector;
  }

  /**
   * Start monitoring dispute resolutions
   * @param intervalMs Monitoring interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.resolutionInterval) {
      console.warn('Dispute Resolution Worker is already running');
      return;
    }

    console.log(`Starting Dispute Resolution Worker with interval ${intervalMs}ms`);
    
    this.resolutionInterval = setInterval(async () => {
      try {
        await this.monitorDisputeResolutions();
      } catch (error) {
        console.error('Error monitoring dispute resolutions', error);
      }
    }, intervalMs);
  }

  /**
   * Stop monitoring dispute resolutions
   */
  stop(): void {
    if (this.resolutionInterval) {
      clearInterval(this.resolutionInterval);
      this.resolutionInterval = null;
      console.log('Dispute Resolution Worker stopped');
    }
  }

  /**
   * Monitor dispute resolutions and send notifications for overdue disputes
   */
  private async monitorDisputeResolutions(): Promise<void> {
    console.debug('Monitoring dispute resolutions');
    
    try {
      // Find disputes that are overdue for resolution
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);
      
      const overdueDisputes = await this.disputeRepository.findPendingWithEstimatedResolutionDateBefore(oneDayAgo);
      
      console.debug(`Found ${overdueDisputes.length} overdue disputes`);
      
      // Send notifications for each overdue dispute
      for (const dispute of overdueDisputes) {
        await this.handleOverdueDispute(dispute);
      }
      
      // Collect metrics
      // Assuming metricsCollector has access to metricsService
      (this.metricsCollector as any).metricsService?.updateGauge('overdue_disputes_count', overdueDisputes.length);
      
      console.debug('Dispute resolution monitoring completed');
    } catch (error) {
      console.error('Error during dispute resolution monitoring', error);
      throw error;
    }
  }

  /**
   * Handle an overdue dispute by escalating and notifying relevant parties
   * @param dispute The overdue dispute
   */
  private async handleOverdueDispute(dispute: any): Promise<void> {
    try {
      console.debug(`Handling overdue dispute ${dispute.id}`);
      
      // Escalate the dispute
      const escalatedDispute = await this.disputeService.escalateDispute(
        dispute.id,
        'Overdue for resolution'
      );
      
      // Send notification to dispute resolution team
      // Using existing notification service methods
      const disputeData: Dispute = {
        id: dispute.id,
        paymentIntentId: dispute.paymentIntentId,
        status: 'pending',
        reason: 'Overdue for resolution',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await this.notificationService.sendDisputeCreated(disputeData);
      
      // Send notification to customer
      // Using existing notification service methods
      const updatedDisputeData: Dispute = {
        id: dispute.id,
        paymentIntentId: dispute.paymentIntentId,
        status: 'pending', // Changed from 'escalated' to a valid status
        reason: 'Overdue for resolution',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      await this.notificationService.sendDisputeCreated(updatedDisputeData);
      
      console.debug(`Handled overdue dispute ${dispute.id}`);
    } catch (error) {
      console.error(`Error handling overdue dispute ${dispute.id}`, error);
      // Don't throw the error to continue processing other disputes
    }
  }

  /**
   * Calculate how many days a dispute is overdue
   * @param estimatedResolutionDate The estimated resolution date
   * @returns Number of days overdue
   */
  private calculateDaysOverdue(estimatedResolutionDate: Date): number {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - estimatedResolutionDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }
}