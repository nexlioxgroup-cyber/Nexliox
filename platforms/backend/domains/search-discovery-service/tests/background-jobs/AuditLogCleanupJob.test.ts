import { AuditLogCleanupJob } from '../../src/background-jobs/AuditLogCleanupJob';
import { Pool } from 'pg';

// Mock the database pool
const mockPool = {} as unknown as Pool;

// Mock the AuditService
jest.mock('../../src/infrastructure/audit/AuditService');
import { AuditService } from '../../src/infrastructure/audit/AuditService';

const mockCleanupOldLogs = jest.fn();

(AuditService as jest.Mock).mockImplementation(() => {
  return {
    cleanupOldLogs: mockCleanupOldLogs,
  };
});

describe('AuditLogCleanupJob', () => {
  let auditLogCleanupJob: AuditLogCleanupJob;

  beforeEach(() => {
    auditLogCleanupJob = new AuditLogCleanupJob(mockPool);
    mockCleanupOldLogs.mockClear();
  });

  afterEach(() => {
    // Clear any timers
    jest.clearAllTimers();
  });

  describe('start', () => {
    it('should start the cleanup job and run immediately', async () => {
      mockCleanupOldLogs.mockResolvedValue(5);

      await auditLogCleanupJob.start();

      expect(mockCleanupOldLogs).toHaveBeenCalledTimes(1);
      expect(auditLogCleanupJob.isJobRunning()).toBe(true);
    });

    it('should not start if already running', async () => {
      mockCleanupOldLogs.mockResolvedValue(5);

      // Start the job
      await auditLogCleanupJob.start();
      
      // Try to start again
      await auditLogCleanupJob.start();

      // Should only have been called once
      expect(mockCleanupOldLogs).toHaveBeenCalledTimes(1);
    });
  });

  describe('stop', () => {
    it('should stop the cleanup job', async () => {
      mockCleanupOldLogs.mockResolvedValue(5);

      await auditLogCleanupJob.start();
      expect(auditLogCleanupJob.isJobRunning()).toBe(true);

      await auditLogCleanupJob.stop();
      expect(auditLogCleanupJob.isJobRunning()).toBe(false);
    });
  });

  describe('cleanup', () => {
    it('should perform cleanup operation', async () => {
      mockCleanupOldLogs.mockResolvedValue(3);

      // Call the private cleanup method through the start method
      await auditLogCleanupJob.start();

      expect(mockCleanupOldLogs).toHaveBeenCalledTimes(1);
    });

    it('should handle cleanup errors', async () => {
      const error = new Error('Cleanup failed');
      mockCleanupOldLogs.mockRejectedValue(error);

      await expect(auditLogCleanupJob.start()).rejects.toThrow('Cleanup failed');
    });
  });
});