import { NotificationService } from '@application/services/NotificationService';
import { PaymentIntentRepository } from '@domain/repositories/PaymentIntentRepository';
import { PayoutRepository } from '@domain/repositories/PayoutRepository';
import { RefundRepository } from '@domain/repositories/RefundRepository';
import { DisputeRepository } from '@domain/repositories/DisputeRepository';

export class NotificationWorker {
  private readonly notificationService: NotificationService;
  private readonly paymentIntentRepository: PaymentIntentRepository;
  private readonly payoutRepository: PayoutRepository;
  private readonly refundRepository: RefundRepository;
  private readonly disputeRepository: DisputeRepository;
  private notificationInterval: NodeJS.Timeout | null = null;
  private lastProcessedTimestamp: Date;

  constructor(
    notificationService: NotificationService,
    paymentIntentRepository: PaymentIntentRepository,
    payoutRepository: PayoutRepository,
    refundRepository: RefundRepository,
    disputeRepository: DisputeRepository
  ) {
    this.notificationService = notificationService;
    this.paymentIntentRepository = paymentIntentRepository;
    this.payoutRepository = payoutRepository;
    this.refundRepository = refundRepository;
    this.disputeRepository = disputeRepository;
    this.lastProcessedTimestamp = new Date(Date.now() - 60 * 60 * 1000); // 1 hour ago
  }

  /**
   * Start the notification worker
   * @param intervalMs Check interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.notificationInterval) {
      console.warn('Notification Worker is already running');
      return;
    }

    console.log(`Starting Notification Worker with interval ${intervalMs}ms`);
    
    this.notificationInterval = setInterval(async () => {
      try {
        await this.processPendingNotifications();
      } catch (error) {
        console.error('Error processing notifications', error);
      }
    }, intervalMs);
  }

  /**
   * Stop the notification worker
   */
  stop(): void {
    if (this.notificationInterval) {
      clearInterval(this.notificationInterval);
      this.notificationInterval = null;
      console.log('Notification Worker stopped');
    }
  }

  /**
   * Process pending notifications for all entity types
   */
  private async processPendingNotifications(): Promise<void> {
    console.debug('Processing pending notifications');
    
    try {
      // Process payment intents
      await this.processPaymentIntentNotifications();
      
      // Process payouts
      await this.processPayoutNotifications();
      
      // Process refunds
      await this.processRefundNotifications();
      
      // Process disputes
      await this.processDisputeNotifications();
      
      // Update the last processed timestamp
      this.lastProcessedTimestamp = new Date();
      
      console.debug('Pending notifications processing completed');
    } catch (error) {
      console.error('Error during notifications processing:', error);
      throw error;
    }
  }

  /**
   * Process payment intent notifications
   */
  private async processPaymentIntentNotifications(): Promise<void> {
    console.debug('Processing payment intent notifications');
    
    try {
      // Get recently updated payment intents
      const recentPaymentIntents = await this.paymentIntentRepository.findUpdatedAfter(this.lastProcessedTimestamp);
      
      for (const paymentIntent of recentPaymentIntents) {
        try {
          switch (paymentIntent.status) {
            case 'pending':
              await this.notificationService.sendPaymentIntentCreated(paymentIntent);
              break;
            case 'captured':
              await this.notificationService.sendPaymentIntentCaptured(paymentIntent);
              break;
            case 'failed':
              await this.notificationService.sendPaymentIntentFailed(paymentIntent);
              break;
            case 'cancelled':
              // No specific notification for cancelled payment intents
              break;
          }
        } catch (error) {
          console.error(`Error sending notification for payment intent ${paymentIntent.id}:`, error);
        }
      }
      
      console.debug(`Processed ${recentPaymentIntents.length} payment intent notifications`);
    } catch (error) {
      console.error('Error processing payment intent notifications:', error);
      throw error;
    }
  }

  /**
   * Process payout notifications
   */
  private async processPayoutNotifications(): Promise<void> {
    console.debug('Processing payout notifications');
    
    try {
      // Get recently updated payouts
      const recentPayouts = await this.payoutRepository.findUpdatedAfter(this.lastProcessedTimestamp);
      
      for (const payout of recentPayouts) {
        try {
          switch (payout.status) {
            case 'pending':
              await this.notificationService.sendPayoutInitiated(payout);
              break;
            case 'completed':
              await this.notificationService.sendPayoutCompleted(payout);
              break;
            case 'failed':
              await this.notificationService.sendPayoutFailed(payout);
              break;
            case 'cancelled':
              // No specific notification for cancelled payouts
              break;
          }
        } catch (error) {
          console.error(`Error sending notification for payout ${payout.id}:`, error);
        }
      }
      
      console.debug(`Processed ${recentPayouts.length} payout notifications`);
    } catch (error) {
      console.error('Error processing payout notifications:', error);
      throw error;
    }
  }

  /**
   * Process refund notifications
   */
  private async processRefundNotifications(): Promise<void> {
    console.debug('Processing refund notifications');
    
    try {
      // Get recently updated refunds
      const recentRefunds = await this.refundRepository.findUpdatedAfter(this.lastProcessedTimestamp);
      
      for (const refund of recentRefunds) {
        try {
          switch (refund.status) {
            case 'pending':
              await this.notificationService.sendRefundCreated(refund);
              break;
            case 'processed':
              await this.notificationService.sendRefundProcessed(refund);
              break;
            case 'failed':
              await this.notificationService.sendRefundFailed(refund);
              break;
          }
        } catch (error) {
          console.error(`Error sending notification for refund ${refund.id}:`, error);
        }
      }
      
      console.debug(`Processed ${recentRefunds.length} refund notifications`);
    } catch (error) {
      console.error('Error processing refund notifications:', error);
      throw error;
    }
  }

  /**
   * Process dispute notifications
   */
  private async processDisputeNotifications(): Promise<void> {
    console.debug('Processing dispute notifications');
    
    try {
      // Get recently updated disputes
      const recentDisputes = await this.disputeRepository.findUpdatedAfter(this.lastProcessedTimestamp);
      
      for (const dispute of recentDisputes) {
        try {
          switch (dispute.status) {
            case 'pending':
              await this.notificationService.sendDisputeCreated(dispute);
              break;
            case 'resolved':
              await this.notificationService.sendDisputeResolved(dispute);
              break;
            case 'rejected':
              await this.notificationService.sendDisputeRejected(dispute);
              break;
            case 'won':
            case 'lost':
              // For won/lost disputes, we'll send a resolved notification
              await this.notificationService.sendDisputeResolved(dispute);
              break;
          }
        } catch (error) {
          console.error(`Error sending notification for dispute ${dispute.id}:`, error);
        }
      }
      
      console.debug(`Processed ${recentDisputes.length} dispute notifications`);
    } catch (error) {
      console.error('Error processing dispute notifications:', error);
      throw error;
    }
  }
}