import { AuditLogCleanupWorker } from '../../src/background-jobs/AuditLogCleanupWorker';
import { PCIComplianceService } from '../../src/application/services/PCIComplianceService';

describe('AuditLogCleanupWorker', () => {
  let auditLogCleanupWorker: AuditLogCleanupWorker;
  let mockPCIComplianceService: jest.Mocked<PCIComplianceService>;

  beforeEach(() => {
    // Create mock PCI compliance service
    mockPCIComplianceService = {
      cleanupAuditLogs: jest.fn(),
    } as any;

    auditLogCleanupWorker = new AuditLogCleanupWorker(mockPCIComplianceService);
  });

  afterEach(() => {
    // Clear any timers
    jest.clearAllTimers();
  });

  describe('start', () => {
    it('should start the worker with default interval and retention', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      auditLogCleanupWorker.start();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Audit Log Cleanup Worker with interval 86400000ms and retention 90 days');
      
      consoleLogSpy.mockRestore();
    });

    it('should start the worker with custom interval and retention', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      auditLogCleanupWorker.start(5000, 30);
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Audit Log Cleanup Worker with interval 5000ms and retention 30 days');
      
      consoleLogSpy.mockRestore();
    });

    it('should warn if worker is already running', () => {
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Start the worker
      auditLogCleanupWorker.start(1000, 30);
      
      // Try to start again
      auditLogCleanupWorker.start(1000, 30);
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Audit Log Cleanup Worker is already running');
      
      consoleWarnSpy.mockRestore();
      consoleLogSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the worker', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Start the worker
      auditLogCleanupWorker.start(1000, 30);
      
      // Stop the worker
      auditLogCleanupWorker.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Audit Log Cleanup Worker stopped');
      
      consoleLogSpy.mockRestore();
    });

    it('should not throw an error when stopping a non-running worker', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Stop the worker without starting it
      auditLogCleanupWorker.stop();
      
      // Should not have logged anything
      expect(consoleLogSpy).not.toHaveBeenCalledWith('Audit Log Cleanup Worker stopped');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('cleanupAuditLogs', () => {
    it('should call cleanupAuditLogs on the PCI compliance service', async () => {
      mockPCIComplianceService.cleanupAuditLogs.mockResolvedValue(5);
      
      // Use private method through reflection for testing
      const cleanupMethod = (auditLogCleanupWorker as any).cleanupAuditLogs;
      await cleanupMethod.call(auditLogCleanupWorker, 90);
      
      expect(mockPCIComplianceService.cleanupAuditLogs).toHaveBeenCalledWith(90);
    });

    it('should handle errors when cleaning up audit logs', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      mockPCIComplianceService.cleanupAuditLogs.mockRejectedValue(new Error('Cleanup failed'));
      
      // Use private method through reflection for testing
      const cleanupMethod = (auditLogCleanupWorker as any).cleanupAuditLogs;
      await expect(cleanupMethod.call(auditLogCleanupWorker, 90)).rejects.toThrow('Cleanup failed');
      
      expect(mockPCIComplianceService.cleanupAuditLogs).toHaveBeenCalledWith(90);
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error during audit log cleanup', expect.any(Error));
      
      consoleErrorSpy.mockRestore();
    });
  });
});