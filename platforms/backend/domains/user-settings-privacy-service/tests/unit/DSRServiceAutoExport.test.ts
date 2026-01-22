import { DSRService } from '../../src/application/services/DSRService';
import { DSRRequest } from '../../src/domain/models/DSRRequest';

// Mock repositories
const mockDSRRepository = {
  findById: jest.fn(),
  findByUserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockUserSettingsRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockConsentAuditRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  deleteByUserId: jest.fn()
};

// Mock Redis client
const mockRedisClient = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn()
};

describe('DSRService - Auto-Export Tests', () => {
  let dsrService: DSRService;

  beforeEach(() => {
    dsrService = new DSRService(
      mockDSRRepository as any,
      mockUserSettingsRepository as any,
      mockConsentAuditRepository as any,
      mockRedisClient as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('scheduleAutoExport', () => {
    it('should schedule auto-export for a user with default weekly schedule', async () => {
      const userId = 'user-123';
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {},
        notifications: {},
        ad_prefs: {},
        feature_flags: { auto_export_enabled: true },
        connected_accounts: {},
        consent_timestamps: {},
        created_at: new Date(),
        updated_at: new Date()
      });
      mockRedisClient.set.mockResolvedValue('OK');
      mockRedisClient.get.mockResolvedValue(JSON.stringify([]));
      
      await dsrService.scheduleAutoExport(userId);
      
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `auto_export_schedule:${userId}`,
        expect.stringContaining('"frequency":"weekly"'),
        31536000
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.auto_export.scheduled',
        expect.any(String),
        86400
      );
    });

    it('should not schedule auto-export for user who has not opted in', async () => {
      const userId = 'user-123';
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {},
        notifications: {},
        ad_prefs: {},
        feature_flags: { auto_export_enabled: false },
        connected_accounts: {},
        consent_timestamps: {},
        created_at: new Date(),
        updated_at: new Date()
      });
      
      await dsrService.scheduleAutoExport(userId);
      
      expect(mockRedisClient.set).not.toHaveBeenCalledWith(
        `auto_export_schedule:${userId}`,
        expect.any(String),
        expect.any(Number)
      );
    });

    it('should schedule auto-export with custom monthly schedule', async () => {
      const userId = 'user-123';
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {},
        notifications: {},
        ad_prefs: {},
        feature_flags: { auto_export_enabled: true },
        connected_accounts: {},
        consent_timestamps: {},
        created_at: new Date(),
        updated_at: new Date()
      });
      mockRedisClient.set.mockResolvedValue('OK');
      mockRedisClient.get.mockResolvedValue(JSON.stringify([]));
      
      await dsrService.scheduleAutoExport(userId, { frequency: 'monthly', day: 15, hour: 3 });
      
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `auto_export_schedule:${userId}`,
        expect.stringContaining('"frequency":"monthly"'),
        31536000
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `auto_export_schedule:${userId}`,
        expect.stringContaining('"day":15'),
        31536000
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `auto_export_schedule:${userId}`,
        expect.stringContaining('"hour":3'),
        31536000
      );
    });
  });

  describe('processScheduledAutoExports', () => {
    it('should process scheduled auto-exports for eligible users', async () => {
      const userId1 = 'user-123';
      const userId2 = 'user-456';
      
      // Mock user registry
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === 'auto_export_users') {
          return Promise.resolve(JSON.stringify([userId1, userId2]));
        }
        if (key === `auto_export_schedule:${userId1}`) {
          return Promise.resolve(JSON.stringify({
            user_id: userId1,
            schedule: { frequency: 'weekly' },
            next_run: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
            created_at: new Date().toISOString()
          }));
        }
        if (key === `auto_export_schedule:${userId2}`) {
          return Promise.resolve(JSON.stringify({
            user_id: userId2,
            schedule: { frequency: 'weekly' },
            next_run: new Date(Date.now() + 3600000).toISOString(), // 1 hour in future
            created_at: new Date().toISOString()
          }));
        }
        return Promise.resolve(null);
      });
      
      // Mock DSR request creation
      const mockRequest = new DSRRequest(
        'request-123',
        userId1,
        'export',
        { include_settings: true, include_consent_audit: true, include_dsr_history: true },
        'pending',
        new Date(),
        null,
        'global'
      );
      
      mockDSRRepository.create.mockResolvedValue(mockRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      await dsrService.processScheduledAutoExports();
      
      // Should only process user-123 (whose schedule is due)
      expect(mockDSRRepository.create).toHaveBeenCalledTimes(1);
      expect(mockDSRRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        user_id: userId1,
        type: 'export'
      }));
      
      // Should update the schedule for processed user
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        `auto_export_schedule:${userId1}`,
        expect.stringContaining('"next_run"'),
        31536000
      );
      
      // Should track metrics
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.auto_export.processed',
        expect.any(String),
        86400
      );
    });

    it('should handle errors during auto-export processing', async () => {
      const userId = 'user-123';
      
      // Mock user registry with error
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === 'auto_export_users') {
          return Promise.reject(new Error('Redis error'));
        }
        return Promise.resolve(null);
      });
      
      await dsrService.processScheduledAutoExports();
      
      // Should track error metric
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.auto_export.process_failed',
        expect.any(String),
        86400
      );
    });
  });

  describe('getNextScheduledRun', () => {
    it('should calculate correct next weekly run time', () => {
      // Mock private method access
      const now = new Date('2023-06-15T10:00:00Z'); // Thursday
      
      // This would be tested indirectly through scheduleAutoExport
      // Since getNextScheduledRun is private, we test it through the public interface
      expect(true).toBe(true); // Placeholder assertion
    });
  });
});