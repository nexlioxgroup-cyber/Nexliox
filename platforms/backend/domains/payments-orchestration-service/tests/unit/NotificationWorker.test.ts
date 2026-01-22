import { NotificationWorker } from '../../src/background-jobs/NotificationWorker';
import { PaymentIntent } from '../../src/domain/models/PaymentIntent';
import { Payout } from '../../src/domain/models/Payout';
import { Refund } from '../../src/domain/models/Refund';
import { Dispute } from '../../src/domain/models/Dispute';

describe('NotificationWorker', () => {
  let notificationWorker: NotificationWorker;
  let mockNotificationService: any;
  let mockPaymentIntentRepository: any;
  let mockPayoutRepository: any;
  let mockRefundRepository: any;
  let mockDisputeRepository: any;

  beforeEach(() => {
    // Create mock repositories and services
    mockNotificationService = {
      sendPaymentIntentCreated: jest.fn(),
      sendPaymentIntentCaptured: jest.fn(),
      sendPaymentIntentFailed: jest.fn(),
      sendPayoutInitiated: jest.fn(),
      sendPayoutCompleted: jest.fn(),
      sendPayoutFailed: jest.fn(),
      sendRefundCreated: jest.fn(),
      sendRefundProcessed: jest.fn(),
      sendRefundFailed: jest.fn(),
      sendDisputeCreated: jest.fn(),
      sendDisputeResolved: jest.fn(),
      sendDisputeRejected: jest.fn(),
    };

    mockPaymentIntentRepository = {
      findUpdatedAfter: jest.fn(),
    };

    mockPayoutRepository = {
      findUpdatedAfter: jest.fn(),
    };

    mockRefundRepository = {
      findUpdatedAfter: jest.fn(),
    };

    mockDisputeRepository = {
      findUpdatedAfter: jest.fn(),
    };

    // Create notification worker with mocks
    notificationWorker = new NotificationWorker(
      mockNotificationService,
      mockPaymentIntentRepository,
      mockPayoutRepository,
      mockRefundRepository,
      mockDisputeRepository
    );
  });

  afterEach(() => {
    // Stop the worker if it's running
    notificationWorker.stop();
  });

  describe('start', () => {
    it('should start the notification worker', () => {
      // Mock console.log to avoid output during tests
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      notificationWorker.start(100); // Use short interval for testing

      expect(consoleSpy).toHaveBeenCalledWith('Starting Notification Worker with interval 100ms');

      consoleSpy.mockRestore();
    });

    it('should not start if already running', () => {
      // Mock console.log and console.warn to avoid output during tests
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Start the worker
      notificationWorker.start(100);
      
      // Try to start again
      notificationWorker.start(100);

      expect(consoleWarnSpy).toHaveBeenCalledWith('Notification Worker is already running');

      consoleLogSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the notification worker', () => {
      // Mock console.log to avoid output during tests
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Start the worker first
      notificationWorker.start(100);
      
      // Stop the worker
      notificationWorker.stop();

      expect(consoleSpy).toHaveBeenCalledWith('Notification Worker stopped');

      consoleSpy.mockRestore();
    });

    it('should not stop if not running', () => {
      // Stop the worker without starting it
      notificationWorker.stop();

      // No error should be thrown
      expect(true).toBe(true);
    });
  });

  describe('processPendingNotifications', () => {
    it('should process payment intent notifications', async () => {
      const paymentIntents: PaymentIntent[] = [
        {
          id: 'pi_123',
          methodToken: 'pm_123',
          payerId: 'user_123',
          amount: 1000,
          currency: 'usd',
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'pi_456',
          methodToken: 'pm_456',
          payerId: 'user_456',
          amount: 2000,
          currency: 'usd',
          status: 'captured',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockPaymentIntentRepository.findUpdatedAfter.mockResolvedValueOnce(paymentIntents);
      mockPayoutRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockRefundRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockDisputeRepository.findUpdatedAfter.mockResolvedValueOnce([]);

      // Mock successful notifications
      mockNotificationService.sendPaymentIntentCreated.mockResolvedValueOnce(undefined);
      mockNotificationService.sendPaymentIntentCaptured.mockResolvedValueOnce(undefined);

      // Access private method for testing
      const processPendingNotifications = (notificationWorker as any).processPendingNotifications.bind(notificationWorker);
      await processPendingNotifications();

      expect(mockPaymentIntentRepository.findUpdatedAfter).toHaveBeenCalled();
      expect(mockNotificationService.sendPaymentIntentCreated).toHaveBeenCalledWith(paymentIntents[0]);
      expect(mockNotificationService.sendPaymentIntentCaptured).toHaveBeenCalledWith(paymentIntents[1]);
    });

    it('should process payout notifications', async () => {
      const payouts: Payout[] = [
        {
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
        },
        {
          id: 'po_456',
          userId: 'user_456',
          payoutRef: 'payout_ref_456',
          status: 'completed',
          scheduledAt: new Date(),
          completedAt: new Date(),
          amount: 2000,
          currency: 'usd',
          riskLevel: 'low',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockPaymentIntentRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockPayoutRepository.findUpdatedAfter.mockResolvedValueOnce(payouts);
      mockRefundRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockDisputeRepository.findUpdatedAfter.mockResolvedValueOnce([]);

      // Mock successful notifications
      mockNotificationService.sendPayoutInitiated.mockResolvedValueOnce(undefined);
      mockNotificationService.sendPayoutCompleted.mockResolvedValueOnce(undefined);

      // Access private method for testing
      const processPendingNotifications = (notificationWorker as any).processPendingNotifications.bind(notificationWorker);
      await processPendingNotifications();

      expect(mockPayoutRepository.findUpdatedAfter).toHaveBeenCalled();
      expect(mockNotificationService.sendPayoutInitiated).toHaveBeenCalledWith(payouts[0]);
      expect(mockNotificationService.sendPayoutCompleted).toHaveBeenCalledWith(payouts[1]);
    });

    it('should process refund notifications', async () => {
      const refunds: Refund[] = [
        {
          id: 're_123',
          paymentIntentId: 'pi_123',
          amount: 500,
          status: 'pending',
          reason: 'customer_request',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 're_456',
          paymentIntentId: 'pi_456',
          amount: 1000,
          status: 'processed',
          reason: 'customer_request',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockPaymentIntentRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockPayoutRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockRefundRepository.findUpdatedAfter.mockResolvedValueOnce(refunds);
      mockDisputeRepository.findUpdatedAfter.mockResolvedValueOnce([]);

      // Mock successful notifications
      mockNotificationService.sendRefundCreated.mockResolvedValueOnce(undefined);
      mockNotificationService.sendRefundProcessed.mockResolvedValueOnce(undefined);

      // Access private method for testing
      const processPendingNotifications = (notificationWorker as any).processPendingNotifications.bind(notificationWorker);
      await processPendingNotifications();

      expect(mockRefundRepository.findUpdatedAfter).toHaveBeenCalled();
      expect(mockNotificationService.sendRefundCreated).toHaveBeenCalledWith(refunds[0]);
      expect(mockNotificationService.sendRefundProcessed).toHaveBeenCalledWith(refunds[1]);
    });

    it('should process dispute notifications', async () => {
      const disputes: Dispute[] = [
        {
          id: 'dp_123',
          paymentIntentId: 'pi_123',
          status: 'pending',
          reason: 'product_not_received',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'dp_456',
          paymentIntentId: 'pi_456',
          status: 'resolved',
          reason: 'product_not_received',
          resolution: 'Refund issued',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockPaymentIntentRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockPayoutRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockRefundRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockDisputeRepository.findUpdatedAfter.mockResolvedValueOnce(disputes);

      // Mock successful notifications
      mockNotificationService.sendDisputeCreated.mockResolvedValueOnce(undefined);
      mockNotificationService.sendDisputeResolved.mockResolvedValueOnce(undefined);

      // Access private method for testing
      const processPendingNotifications = (notificationWorker as any).processPendingNotifications.bind(notificationWorker);
      await processPendingNotifications();

      expect(mockDisputeRepository.findUpdatedAfter).toHaveBeenCalled();
      expect(mockNotificationService.sendDisputeCreated).toHaveBeenCalledWith(disputes[0]);
      expect(mockNotificationService.sendDisputeResolved).toHaveBeenCalledWith(disputes[1]);
    });

    it('should handle errors during notification processing', async () => {
      const paymentIntents: PaymentIntent[] = [
        {
          id: 'pi_123',
          methodToken: 'pm_123',
          payerId: 'user_123',
          amount: 1000,
          currency: 'usd',
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockPaymentIntentRepository.findUpdatedAfter.mockResolvedValueOnce(paymentIntents);
      mockPayoutRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockRefundRepository.findUpdatedAfter.mockResolvedValueOnce([]);
      mockDisputeRepository.findUpdatedAfter.mockResolvedValueOnce([]);

      // Mock failed notification
      const error = new Error('Notification failed');
      mockNotificationService.sendPaymentIntentCreated.mockRejectedValueOnce(error);

      // Mock console.error to avoid output during tests
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Access private method for testing
      const processPendingNotifications = (notificationWorker as any).processPendingNotifications.bind(notificationWorker);
      await processPendingNotifications();

      expect(mockPaymentIntentRepository.findUpdatedAfter).toHaveBeenCalled();
      expect(mockNotificationService.sendPaymentIntentCreated).toHaveBeenCalledWith(paymentIntents[0]);
      expect(consoleSpy).toHaveBeenCalledWith(
        `Error sending notification for payment intent ${paymentIntents[0].id}:`,
        error
      );

      consoleSpy.mockRestore();
    });
  });
});