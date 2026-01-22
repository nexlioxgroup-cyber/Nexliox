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

describe('DSRService', () => {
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
    it('should create an export request', async () => {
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
      
      const result = await dsrService.requestExport(userId, scope, deliveryAddress);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
    });
  });

  describe('requestDelete', () => {
    it('should create a delete request', async () => {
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
      
      const result = await dsrService.requestDelete(userId, scope, verification);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
    });
  });

  describe('requestCorrection', () => {
    it('should create a correction request', async () => {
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
      
      const result = await dsrService.requestCorrection(userId, scope, corrections);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.create).toHaveBeenCalled();
      expect(mockConsentAuditRepository.create).toHaveBeenCalled();
    });
  });

  describe('getDSRRequest', () => {
    it('should return a DSR request when found', async () => {
      const requestId = 'request-123';
      const mockRequest = new DSRRequest(
        requestId,
        'user-123',
        'export',
        {},
        'pending',
        new Date(),
        null,
        'global'
      );
      
      mockDSRRepository.findById.mockResolvedValue(mockRequest);
      
      const result = await dsrService.getDSRRequest(requestId);
      
      expect(result).toEqual(mockRequest);
      expect(mockDSRRepository.findById).toHaveBeenCalledWith(requestId);
    });

    it('should return null when DSR request not found', async () => {
      const requestId = 'request-123';
      
      mockDSRRepository.findById.mockResolvedValue(null);
      
      const result = await dsrService.getDSRRequest(requestId);
      
      expect(result).toBeNull();
      expect(mockDSRRepository.findById).toHaveBeenCalledWith(requestId);
    });
  });
});