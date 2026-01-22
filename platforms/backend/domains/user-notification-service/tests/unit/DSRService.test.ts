import { DSRService } from '../../src/infrastructure/services/DSRService';
import { NotificationRepositoryImpl } from '../../src/infrastructure/repositories/NotificationRepositoryImpl';
import { NotificationPreferenceRepositoryImpl } from '../../src/infrastructure/repositories/NotificationPreferenceRepositoryImpl';

describe('DSRService', () => {
  let dsrService: DSRService;
  let notificationRepository: NotificationRepositoryImpl;
  let preferenceRepository: NotificationPreferenceRepositoryImpl;

  beforeEach(() => {
    notificationRepository = new NotificationRepositoryImpl();
    preferenceRepository = new NotificationPreferenceRepositoryImpl();
    
    dsrService = new DSRService(
      notificationRepository,
      preferenceRepository
    );
  });

  describe('createDSRRequest', () => {
    it('should create a DSR request successfully', async () => {
      const userId = 'user-123';
      const type = 'export';
      
      const dsrRequest = await dsrService.createDSRRequest(userId, type);
      
      expect(dsrRequest).toBeDefined();
      expect(dsrRequest.userId).toBe(userId);
      expect(dsrRequest.type).toBe(type);
      expect(dsrRequest.status).toBe('pending');
    });

    it('should create a DSR request with reason', async () => {
      const userId = 'user-123';
      const type = 'delete';
      const reason = 'User requested account deletion';
      
      const dsrRequest = await dsrService.createDSRRequest(userId, type, reason);
      
      expect(dsrRequest).toBeDefined();
      expect(dsrRequest.userId).toBe(userId);
      expect(dsrRequest.type).toBe(type);
      expect(dsrRequest.reason).toBe(reason);
      expect(dsrRequest.status).toBe('pending');
    });
  });

  describe('processExportRequest', () => {
    it('should process export request successfully', async () => {
      const userId = 'user-123';
      const dsrRequest = await dsrService.createDSRRequest(userId, 'export');
      
      const exportData = await dsrService.processExportRequest(dsrRequest);
      
      expect(exportData).toBeDefined();
      expect(exportData.userId).toBe(userId);
      expect(dsrRequest.status).toBe('completed');
      expect(dsrRequest.completedAt).toBeDefined();
      expect(dsrRequest.dataSize).toBeDefined();
    });

    it('should throw error for invalid request type', async () => {
      const userId = 'user-123';
      const dsrRequest = await dsrService.createDSRRequest(userId, 'delete');
      
      await expect(dsrService.processExportRequest(dsrRequest))
        .rejects.toThrow('Invalid request type for export');
    });
  });

  describe('processDeletionRequest', () => {
    it('should process deletion request successfully', async () => {
      const userId = 'user-123';
      const dsrRequest = await dsrService.createDSRRequest(userId, 'delete');
      
      const result = await dsrService.processDeletionRequest(dsrRequest);
      
      expect(result).toBe(true);
      expect(dsrRequest.status).toBe('completed');
      expect(dsrRequest.completedAt).toBeDefined();
    });

    it('should throw error for invalid request type', async () => {
      const userId = 'user-123';
      const dsrRequest = await dsrService.createDSRRequest(userId, 'export');
      
      await expect(dsrService.processDeletionRequest(dsrRequest))
        .rejects.toThrow('Invalid request type for deletion');
    });
  });

  describe('processCorrectionRequest', () => {
    it('should process correction request successfully', async () => {
      const userId = 'user-123';
      const dsrRequest = await dsrService.createDSRRequest(userId, 'correct');
      const corrections = {
        preferences: {
          pushEnabled: false,
          emailEnabled: true
        }
      };
      
      const result = await dsrService.processCorrectionRequest(dsrRequest, corrections);
      
      expect(result).toBe(true);
      expect(dsrRequest.status).toBe('completed');
      expect(dsrRequest.completedAt).toBeDefined();
    });

    it('should throw error for invalid request type', async () => {
      const userId = 'user-123';
      const dsrRequest = await dsrService.createDSRRequest(userId, 'export');
      const corrections = {};
      
      await expect(dsrService.processCorrectionRequest(dsrRequest, corrections))
        .rejects.toThrow('Invalid request type for correction');
    });
  });
});