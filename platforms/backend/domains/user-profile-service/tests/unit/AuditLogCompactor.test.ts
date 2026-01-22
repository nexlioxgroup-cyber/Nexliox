import { AuditLogCompactor } from '../../src/background-jobs/AuditLogCompactor';
import { ProfileService } from '../../src/application/services/ProfileService';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock implementations
const mockProfileService = {
  getPendingKYCRequests: jest.fn(),
  updateKYCStatus: jest.fn(),
} as unknown as ProfileService;

const mockProfileRepository = {
  findAll: jest.fn(),
  getVersions: jest.fn(),
} as unknown as ProfileRepository;

describe('AuditLogCompactor', () => {
  let auditLogCompactor: AuditLogCompactor;
  let consoleLogSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    auditLogCompactor = new AuditLogCompactor(mockProfileService, mockProfileRepository);
    
    // Spy on console methods to verify logging
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    // Clear mocks and stop any running intervals
    jest.clearAllMocks();
    auditLogCompactor.stop();
  });

  describe('constructor', () => {
    it('should create an instance with profile service and repository', () => {
      expect(auditLogCompactor).toBeDefined();
    });
  });

  describe('start', () => {
    it('should start the compaction interval', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      auditLogCompactor.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting Audit Log Compactor with interval 1000ms');
    });

    it('should warn if already started', () => {
      auditLogCompactor.start(1000);
      // Clear previous calls to isolate this test
      (consoleLogSpy as jest.Mock).mockClear();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      auditLogCompactor.start(1000);
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('Audit Log Compactor is already running');
    });
  });

  describe('stop', () => {
    it('should stop the compaction interval', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      auditLogCompactor.start(1000);
      auditLogCompactor.stop();
      
      expect(clearIntervalSpy).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('Audit Log Compactor stopped');
    });

    it('should do nothing if not started', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      auditLogCompactor.stop();
      
      expect(clearIntervalSpy).not.toHaveBeenCalled();
    });
  });

  describe('compactLogs', () => {
    it('should compact audit logs successfully', async () => {
      const mockProfiles = [
        { id: 'profile1', userId: 'user1', updatedAt: new Date() },
        { id: 'profile2', userId: 'user2', updatedAt: new Date() }
      ];
      
      const mockAuditLogs = [
        { id: 'log1', profileId: 'profile1', createdAt: new Date(Date.now() - 100 * 24 * 60 * 60 * 1000) },
        { id: 'log2', profileId: 'profile1', createdAt: new Date() }
      ];
      
      (mockProfileRepository.findAll as jest.Mock).mockResolvedValue(mockProfiles);
      (mockProfileRepository.getVersions as jest.Mock).mockResolvedValue(mockAuditLogs);
      
      // Call the private method through reflection
      const compactLogsMethod = (auditLogCompactor as any).compactLogs;
      await compactLogsMethod.call(auditLogCompactor);
      
      expect(mockProfileRepository.findAll).toHaveBeenCalled();
      expect(mockProfileRepository.getVersions).toHaveBeenCalledWith('profile1');
      expect(mockProfileRepository.getVersions).toHaveBeenCalledWith('profile2');
      expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Compacting audit logs older than'));
    });

    it('should handle errors during compaction', async () => {
      (mockProfileRepository.findAll as jest.Mock).mockRejectedValue(new Error('Database error'));
      
      // Call the private method through reflection
      const compactLogsMethod = (auditLogCompactor as any).compactLogs;
      
      await expect(compactLogsMethod.call(auditLogCompactor)).rejects.toThrow('Database error');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error during audit log compaction', expect.any(Error));
    });
  });
});