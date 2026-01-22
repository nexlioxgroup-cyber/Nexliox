import { MetricsCollector } from '../../src/background-jobs/MetricsCollector';

describe('MetricsCollector', () => {
  let metricsCollector: MetricsCollector;
  let mockMetricsService: any;
  let mockPaymentIntentRepository: any;
  let mockPayoutRepository: any;
  let mockRefundRepository: any;
  let mockDisputeRepository: any;
  let mockEscrowRepository: any;
  let mockLedgerEntryRepository: any;

  beforeEach(() => {
    // Create mock repositories and services
    mockMetricsService = {
      incrementCounter: jest.fn(),
      recordHistogram: jest.fn(),
      updateGauge: jest.fn(),
    };

    mockPaymentIntentRepository = {
      findByStatus: jest.fn(),
    };

    mockPayoutRepository = {
      findByStatus: jest.fn(),
    };

    mockRefundRepository = {
      findByStatus: jest.fn(),
    };

    mockDisputeRepository = {
      findByStatus: jest.fn(),
    };

    mockEscrowRepository = {};
    mockLedgerEntryRepository = {};

    // Create metrics collector with mocks
    metricsCollector = new MetricsCollector(
      mockMetricsService,
      mockPaymentIntentRepository,
      mockPayoutRepository,
      mockRefundRepository,
      mockDisputeRepository,
      mockEscrowRepository,
      mockLedgerEntryRepository
    );
  });

  afterEach(() => {
    // Stop the collector if it's running
    metricsCollector.stop();
  });

  describe('start', () => {
    it('should start the metrics collector', () => {
      // Mock console.log to avoid output during tests
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      metricsCollector.start(100); // Use short interval for testing

      expect(consoleSpy).toHaveBeenCalledWith('Starting Metrics Collector with interval 100ms');

      consoleSpy.mockRestore();
    });

    it('should not start if already running', () => {
      // Mock console.log and console.warn to avoid output during tests
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      // Start the collector
      metricsCollector.start(100);
      
      // Try to start again
      metricsCollector.start(100);

      expect(consoleWarnSpy).toHaveBeenCalledWith('Metrics Collector is already running');

      consoleLogSpy.mockRestore();
      consoleWarnSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the metrics collector', () => {
      // Mock console.log to avoid output during tests
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      // Start the collector first
      metricsCollector.start(100);
      
      // Stop the collector
      metricsCollector.stop();

      expect(consoleSpy).toHaveBeenCalledWith('Metrics Collector stopped');

      consoleSpy.mockRestore();
    });

    it('should not stop if not running', () => {
      // Stop the collector without starting it
      metricsCollector.stop();

      // No error should be thrown
      expect(true).toBe(true);
    });
  });

  describe('collectMetrics', () => {
    it('should collect payment intent metrics', async () => {
      // Mock repository responses
      mockPaymentIntentRepository.findByStatus.mockImplementation(async (status: string) => {
        switch (status) {
          case 'pending':
            return [{}, {}, {}]; // 3 pending
          case 'captured':
            return [{}, {}, {}, {}, {}]; // 5 captured
          case 'failed':
            return [{}]; // 1 failed
          default:
            return [];
        }
      });

      // Access private method for testing
      const collectPaymentIntentMetrics = (metricsCollector as any).collectPaymentIntentMetrics.bind(metricsCollector);
      await collectPaymentIntentMetrics();

      expect(mockPaymentIntentRepository.findByStatus).toHaveBeenCalledWith('pending');
      expect(mockPaymentIntentRepository.findByStatus).toHaveBeenCalledWith('captured');
      expect(mockPaymentIntentRepository.findByStatus).toHaveBeenCalledWith('failed');
      
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payment_intents.pending', 3);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payment_intents.captured', 5);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payment_intents.failed', 1);
    });

    it('should collect payout metrics', async () => {
      // Mock repository responses
      mockPayoutRepository.findByStatus.mockImplementation(async (status: string) => {
        switch (status) {
          case 'pending':
            return [{}, {}, {}]; // 3 pending
          case 'processing':
            return [{}, {}]; // 2 processing
          case 'completed':
            return [{}, {}, {}, {}]; // 4 completed
          case 'failed':
            return [{}]; // 1 failed
          default:
            return [];
        }
      });

      // Access private method for testing
      const collectPayoutMetrics = (metricsCollector as any).collectPayoutMetrics.bind(metricsCollector);
      await collectPayoutMetrics();

      expect(mockPayoutRepository.findByStatus).toHaveBeenCalledWith('pending');
      expect(mockPayoutRepository.findByStatus).toHaveBeenCalledWith('processing');
      expect(mockPayoutRepository.findByStatus).toHaveBeenCalledWith('completed');
      expect(mockPayoutRepository.findByStatus).toHaveBeenCalledWith('failed');
      
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payouts.pending', 3);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payouts.processing', 2);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payouts.completed', 4);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('payouts.failed', 1);
    });

    it('should collect refund metrics', async () => {
      // Mock repository responses
      mockRefundRepository.findByStatus.mockImplementation(async (status: string) => {
        switch (status) {
          case 'pending':
            return [{}, {}, {}]; // 3 pending
          case 'processed':
            return [{}, {}]; // 2 processed
          case 'failed':
            return [{}]; // 1 failed
          default:
            return [];
        }
      });

      // Access private method for testing
      const collectRefundMetrics = (metricsCollector as any).collectRefundMetrics.bind(metricsCollector);
      await collectRefundMetrics();

      expect(mockRefundRepository.findByStatus).toHaveBeenCalledWith('pending');
      expect(mockRefundRepository.findByStatus).toHaveBeenCalledWith('processed');
      expect(mockRefundRepository.findByStatus).toHaveBeenCalledWith('failed');
      
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('refunds.pending', 3);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('refunds.processed', 2);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('refunds.failed', 1);
    });

    it('should collect dispute metrics', async () => {
      // Mock repository responses
      mockDisputeRepository.findByStatus.mockImplementation(async (status: string) => {
        switch (status) {
          case 'pending':
            return [{}, {}, {}]; // 3 pending
          case 'won':
            return [{}, {}]; // 2 won
          case 'lost':
            return [{}]; // 1 lost
          case 'resolved':
            return [{}, {}]; // 2 resolved
          case 'rejected':
            return [{}]; // 1 rejected
          default:
            return [];
        }
      });

      // Access private method for testing
      const collectDisputeMetrics = (metricsCollector as any).collectDisputeMetrics.bind(metricsCollector);
      await collectDisputeMetrics();

      expect(mockDisputeRepository.findByStatus).toHaveBeenCalledWith('pending');
      expect(mockDisputeRepository.findByStatus).toHaveBeenCalledWith('won');
      expect(mockDisputeRepository.findByStatus).toHaveBeenCalledWith('lost');
      expect(mockDisputeRepository.findByStatus).toHaveBeenCalledWith('resolved');
      expect(mockDisputeRepository.findByStatus).toHaveBeenCalledWith('rejected');
      
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('disputes.pending', 3);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('disputes.won', 2);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('disputes.lost', 1);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('disputes.resolved', 2);
      expect(mockMetricsService.updateGauge).toHaveBeenCalledWith('disputes.rejected', 1);
    });

    it('should handle errors during metrics collection', async () => {
      // Mock repository to throw an error
      const error = new Error('Repository error');
      mockPaymentIntentRepository.findByStatus.mockRejectedValueOnce(error);

      // Mock console.error to avoid output during tests
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Access private method for testing
      const collectPaymentIntentMetrics = (metricsCollector as any).collectPaymentIntentMetrics.bind(metricsCollector);
      
      await expect(collectPaymentIntentMetrics()).rejects.toThrow(error);

      expect(consoleSpy).toHaveBeenCalledWith('Error collecting payment intent metrics:', error);

      consoleSpy.mockRestore();
    });
  });
});