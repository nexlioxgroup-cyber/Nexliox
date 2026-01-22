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

describe('DSRService - Comprehensive Tests', () => {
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

  describe('requestExport', () => {
    it('should create an export request and track metrics', async () => {
      const userId = 'user-123';
      const scope = { include_settings: true };
      const deliveryAddress = 'user@example.com';
      
      const mockRequest = new DSRRequest(
        'request-123',
        userId,
        'export',
        scope,
        'pending',
        new Date(),
        null,
        'global'
      );
      
      mockDSRRepository.create.mockResolvedValue(mockRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.requestExport(userId, scope, deliveryAddress);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:dsr.request.rate'),
        expect.any(String),
        86400
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:dsr.export.requested'),
        expect.any(String),
        86400
      );
    });
  });

  describe('requestDelete', () => {
    it('should create a delete request and track metrics', async () => {
      const userId = 'user-123';
      const scope = { include_settings: true };
      const verification = 'verification-token';
      
      const mockRequest = new DSRRequest(
        'request-123',
        userId,
        'delete',
        scope,
        'pending',
        new Date(),
        null,
        'global'
      );
      
      mockDSRRepository.create.mockResolvedValue(mockRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.requestDelete(userId, scope, verification);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:dsr.request.rate'),
        expect.any(String),
        86400
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:dsr.delete.requested'),
        expect.any(String),
        86400
      );
    });
  });

  describe('requestCorrection', () => {
    it('should create a correction request and track metrics', async () => {
      const userId = 'user-123';
      const scope = { include_settings: true };
      const corrections = { privacy: { search_visibility: false } };
      
      const mockRequest = new DSRRequest(
        'request-123',
        userId,
        'correct',
        scope,
        'pending',
        new Date(),
        null,
        'global'
      );
      
      mockDSRRepository.create.mockResolvedValue(mockRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.requestCorrection(userId, scope, corrections);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:dsr.request.rate'),
        expect.any(String),
        86400
      );
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining('metric:dsr.correction.requested'),
        expect.any(String),
        86400
      );
    });
  });

  describe('processExport', () => {
    it('should process export successfully and track metrics', async () => {
      const requestId = 'request-123';
      const userId = 'user-123';
      
      const mockRequest = new DSRRequest(
        requestId,
        userId,
        'export',
        { include_settings: true },
        'pending',
        new Date(),
        null,
        'global'
      );
      
      const completedRequest = new DSRRequest(
        requestId,
        userId,
        'export',
        { include_settings: true },
        'completed',
        new Date(),
        new Date(),
        'global'
      );
      
      mockDSRRepository.findById.mockResolvedValue(mockRequest);
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {
          search_visibility: true,
          feed_visibility: 'public',
          ad_personalization: true,
          data_sharing: false
        },
        notifications: {
          email: {
            marketing: true,
            updates: true,
            security: true
          },
          push: {
            messages: true,
            mentions: true,
            comments: true
          }
        },
        ad_prefs: {
          personalized_ads: true,
          third_party_sharing: false
        },
        feature_flags: {},
        connected_accounts: {},
        consent_timestamps: {
          privacy_policy: new Date(),
          terms_of_service: new Date(),
          ad_personalization: new Date(),
          data_sharing: new Date()
        },
        created_at: new Date(),
        updated_at: new Date()
      });
      mockDSRRepository.findByUserId.mockResolvedValue([]); // For DSR history
      mockDSRRepository.update.mockResolvedValue(completedRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      
      // Mock Redis client methods
      mockRedisClient.set.mockResolvedValue('OK');
      mockRedisClient.get.mockResolvedValue(null);
      mockRedisClient.exists.mockResolvedValue(false);
      
      const result = await dsrService.processExport(requestId);
      
      expect(result.status).toBe('completed');
      expect(mockDSRRepository.update).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.export.completed',
        expect.any(String),
        86400
      );
    });

    it('should handle export failure and track metrics', async () => {
      const requestId = 'request-123';
      const userId = 'user-123';
      
      const mockRequest = new DSRRequest(
        requestId,
        userId,
        'export',
        { include_settings: true },
        'pending',
        new Date(),
        null,
        'global'
      );
      
      const failedRequest = new DSRRequest(
        requestId,
        userId,
        'export',
        { include_settings: true },
        'failed',
        new Date(),
        new Date(),
        'global'
      );
      
      mockDSRRepository.findById.mockResolvedValue(mockRequest);
      mockUserSettingsRepository.findByUserId.mockRejectedValue(new Error('Database error'));
      mockDSRRepository.update.mockResolvedValue(failedRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.processExport(requestId);
      
      expect(result.status).toBe('failed');
      expect(mockDSRRepository.update).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.export.failed',
        expect.any(String),
        86400
      );
    });
  });

  describe('processDelete', () => {
    it('should process delete successfully and track metrics', async () => {
      const requestId = 'request-123';
      const userId = 'user-123';
      
      const mockRequest = new DSRRequest(
        requestId,
        userId,
        'delete',
        { include_settings: true },
        'pending',
        new Date(),
        null,
        'global'
      );
      
      const completedRequest = new DSRRequest(
        requestId,
        userId,
        'delete',
        { include_settings: true },
        'completed',
        new Date(),
        new Date(),
        'global'
      );
      
      mockDSRRepository.findById.mockResolvedValue(mockRequest);
      mockRedisClient.exists.mockResolvedValue(false); // No legal hold
      mockRedisClient.get.mockResolvedValue(null); // No retention rules
      mockDSRRepository.update.mockResolvedValue(completedRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.processDelete(requestId);
      
      expect(result.status).toBe('completed');
      expect(mockDSRRepository.update).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.delete.completed',
        expect.any(String),
        86400
      );
    });

    it('should fail delete due to legal hold and track metrics', async () => {
      const requestId = 'request-123';
      const userId = 'user-123';
      
      const mockRequest = new DSRRequest(
        requestId,
        userId,
        'delete',
        { include_settings: true },
        'pending',
        new Date(),
        null,
        'global'
      );
      
      const failedRequest = new DSRRequest(
        requestId,
        userId,
        'delete',
        { include_settings: true },
        'failed',
        new Date(),
        new Date(),
        'global'
      );
      
      mockDSRRepository.findById.mockResolvedValue(mockRequest);
      mockRedisClient.exists.mockResolvedValue(true); // Legal hold exists
      mockDSRRepository.update.mockResolvedValue(failedRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.processDelete(requestId);
      
      expect(result.status).toBe('failed');
      expect(mockDSRRepository.update).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.delete.failed',
        expect.any(String),
        86400
      );
    });
  });

  describe('processCorrection', () => {
    it('should process correction successfully and track metrics', async () => {
      const requestId = 'request-123';
      const userId = 'user-123';
      
      const mockRequest = new DSRRequest(
        requestId,
        userId,
        'correct',
        { include_settings: true },
        'pending',
        new Date(),
        null,
        'global'
      );
      
      const completedRequest = new DSRRequest(
        requestId,
        userId,
        'correct',
        { include_settings: true },
        'completed',
        new Date(),
        new Date(),
        'global'
      );
      
      mockDSRRepository.findById.mockResolvedValue(mockRequest);
      mockDSRRepository.update.mockResolvedValue(completedRequest);
      mockConsentAuditRepository.create.mockResolvedValue({});
      mockRedisClient.set.mockResolvedValue('OK');
      
      const result = await dsrService.processCorrection(requestId);
      
      expect(result.status).toBe('completed');
      expect(mockDSRRepository.update).toHaveBeenCalled();
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        'metric:dsr.correction.completed',
        expect.any(String),
        86400
      );
    });
  });

  describe('scheduleAutoExport', () => {
    it('should schedule auto-export for a user', async () => {
      const userId = 'user-123';
      
      mockUserSettingsRepository.findByUserId.mockResolvedValue({
        user_id: userId,
        privacy: {},
        notifications: {},
        ad_prefs: {},
        feature_flags: {},
        connected_accounts: {},
        consent_timestamps: {},
        created_at: new Date(),
        updated_at: new Date()
      });
      mockRedisClient.set.mockResolvedValue('OK');
      
      await dsrService.scheduleAutoExport(userId);
      
      expect(mockRedisClient.set).toHaveBeenCalledWith(
        expect.stringContaining(`auto_export_schedule:${userId}`),
        expect.any(String),
        31536000
      );
    });
  });
});