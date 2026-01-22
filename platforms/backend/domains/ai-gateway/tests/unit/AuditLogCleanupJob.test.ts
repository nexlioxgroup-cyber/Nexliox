import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { AuditLogCleanupJob } from "../../src/background-jobs/AuditLogCleanupJob";
import { AuditLogRepository } from "../../src/domain/repositories/AuditLogRepository";

describe("AuditLogCleanupJob", () => {
  let auditLogCleanupJob: AuditLogCleanupJob;
  let mockAuditLogRepository: jest.Mocked<AuditLogRepository>;

  beforeEach(() => {
    // Mock the AuditLogRepository
    mockAuditLogRepository = {
      save: jest.fn(),
      findById: jest.fn(),
      findByUserId: jest.fn(),
      findByAction: jest.fn(),
      findByResourceType: jest.fn(),
      deleteById: jest.fn(),
      deleteOlderThan: jest.fn(),
    } as unknown as jest.Mocked<AuditLogRepository>;
    
    auditLogCleanupJob = new AuditLogCleanupJob(mockAuditLogRepository);
  });

  describe("constructor", () => {
    it("should create an AuditLogCleanupJob instance", () => {
      expect(auditLogCleanupJob).toBeDefined();
      expect(auditLogCleanupJob).toBeInstanceOf(AuditLogCleanupJob);
    });
  });

  describe("start", () => {
    it("should start the cleanup job with default parameters", () => {
      // Mock setInterval
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      setIntervalSpy.mockImplementation((callback: any, interval: any) => {
        // Don't actually start the interval, just return a mock ID
        return 1 as any;
      });
      
      auditLogCleanupJob.start();
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 86400000);
      
      // Clean up
      setIntervalSpy.mockRestore();
    });

    it("should start the cleanup job with custom parameters", () => {
      // Mock setInterval
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      setIntervalSpy.mockImplementation((callback: any, interval: any) => {
        // Don't actually start the interval, just return a mock ID
        return 1 as any;
      });
      
      auditLogCleanupJob.start(3600000, 30); // 1 hour, 30 days
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 3600000);
      
      // Clean up
      setIntervalSpy.mockRestore();
    });

    it("should warn if job is already running", () => {
      // Mock setInterval
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      setIntervalSpy.mockImplementation((callback: any, interval: any) => {
        // Don't actually start the interval, just return a mock ID
        return 1 as any;
      });
      
      // Start the job twice
      auditLogCleanupJob.start();
      const consoleSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
      auditLogCleanupJob.start();
      
      expect(consoleSpy).toHaveBeenCalledWith("Audit Log Cleanup Job is already running");
      
      // Clean up
      setIntervalSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("stop", () => {
    it("should stop the cleanup job", () => {
      // Mock clearInterval and setInterval
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      setIntervalSpy.mockImplementation((callback: any, interval: any) => {
        // Don't actually start the interval, just return a mock ID
        return 1 as any;
      });
      
      // First start the job
      auditLogCleanupJob.start();
      
      // Then stop it
      const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
      auditLogCleanupJob.stop();
      
      expect(clearIntervalSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith("Audit Log Cleanup Job stopped");
      
      // Clean up
      clearIntervalSpy.mockRestore();
      setIntervalSpy.mockRestore();
      consoleSpy.mockRestore();
    });

    it("should do nothing if job is not running", () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      const consoleSpy = jest.spyOn(console, "log").mockImplementation(() => {});
      
      auditLogCleanupJob.stop();
      
      expect(clearIntervalSpy).not.toHaveBeenCalled();
      expect(consoleSpy).not.toHaveBeenCalledWith("Audit Log Cleanup Job stopped");
      
      // Clean up
      clearIntervalSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe("cleanupOldLogs", () => {
    it("should clean up old audit logs", async () => {
      const retentionDays = 30;
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - retentionDays);
      
      mockAuditLogRepository.deleteOlderThan.mockResolvedValue(5);
      
      // Access private method through casting
      const cleanupMethod = (auditLogCleanupJob as any).cleanupOldLogs.bind(auditLogCleanupJob);
      const consoleSpy = jest.spyOn(console, "debug").mockImplementation(() => {});
      
      await cleanupMethod(retentionDays);
      
      expect(mockAuditLogRepository.deleteOlderThan).toHaveBeenCalledWith(
        expect.any(Date)
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        `Audit log cleanup completed. Deleted 5 old audit logs`
      );
      
      // Clean up
      consoleSpy.mockRestore();
    });

    it("should handle errors during cleanup", async () => {
      const retentionDays = 30;
      const errorMessage = "Database error";
      
      mockAuditLogRepository.deleteOlderThan.mockRejectedValue(new Error(errorMessage));
      
      // Access private method through casting
      const cleanupMethod = (auditLogCleanupJob as any).cleanupOldLogs.bind(auditLogCleanupJob);
      const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});
      
      await expect(cleanupMethod(retentionDays)).rejects.toThrow(errorMessage);
      
      expect(mockAuditLogRepository.deleteOlderThan).toHaveBeenCalledWith(
        expect.any(Date)
      );
      expect(consoleSpy).toHaveBeenCalledWith(
        "Error during audit log cleanup",
        expect.any(Error)
      );
      
      // Clean up
      consoleSpy.mockRestore();
    });
  });
});