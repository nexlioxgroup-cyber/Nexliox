import { EscrowAutoReleaseWorker } from '../../src/background-jobs/EscrowAutoReleaseWorker';
import { EscrowService } from '../../src/application/services/EscrowService';

describe('EscrowAutoReleaseWorker', () => {
  let escrowAutoReleaseWorker: EscrowAutoReleaseWorker;
  let mockEscrowService: jest.Mocked<EscrowService>;

  beforeEach(() => {
    // Create mock escrow service
    mockEscrowService = {
      autoReleaseEscrows: jest.fn(),
    } as any;

    escrowAutoReleaseWorker = new EscrowAutoReleaseWorker(mockEscrowService);
  });

  afterEach(() => {
    // Clear any timers
    jest.clearAllTimers();
  });

  describe('start', () => {
    it('should start the worker with default interval', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      escrowAutoReleaseWorker.start();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Escrow Auto-Release Worker with interval 3600000ms');
      
      consoleLogSpy.mockRestore();
    });

    it('should start the worker with custom interval', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      escrowAutoReleaseWorker.start(5000);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Escrow Auto-Release Worker with interval 5000ms');
      
      consoleLogSpy.mockRestore();
    });

    it('should warn if worker is already running', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Start the worker
      escrowAutoReleaseWorker.start(1000);
      
      // Try to start again
      escrowAutoReleaseWorker.start(1000);
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Escrow Auto-Release Worker is already running');
      
      consoleWarnSpy.mockRestore();
      consoleLogSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the worker', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Start the worker
      escrowAutoReleaseWorker.start(1000);
      
      // Stop the worker
      escrowAutoReleaseWorker.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Escrow Auto-Release Worker stopped');
      
      consoleLogSpy.mockRestore();
    });

    it('should not throw an error when stopping a non-running worker', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Stop the worker without starting it
      escrowAutoReleaseWorker.stop();
      
      // Should not have logged anything
      expect(consoleLogSpy).not.toHaveBeenCalledWith('Escrow Auto-Release Worker stopped');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('runOnce', () => {
    it('should run the auto-release job once', async () => {
      mockEscrowService.autoReleaseEscrows.mockResolvedValue(5);
      
      await escrowAutoReleaseWorker.runOnce();
      
      expect(mockEscrowService.autoReleaseEscrows).toHaveBeenCalled();
    });

    it('should handle errors when running the auto-release job once', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockEscrowService.autoReleaseEscrows.mockRejectedValue(new Error('Auto-release failed'));
      
      await expect(escrowAutoReleaseWorker.runOnce()).rejects.toThrow('Auto-release failed');
      
      expect(mockEscrowService.autoReleaseEscrows).toHaveBeenCalled();
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error executing escrow auto-release job', expect.any(Error));
      
      consoleErrorSpy.mockRestore();
    });
  });
});