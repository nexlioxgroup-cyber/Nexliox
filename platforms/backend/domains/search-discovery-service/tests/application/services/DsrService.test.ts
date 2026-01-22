import { DsrService } from '../../../src/application/services/DsrService';
import { SearchIndex } from '../../../src/domain/models/SearchIndex';

// Mock the database pool
const mockPool = {};

// Mock the repositories and services
jest.mock('../../../src/infrastructure/repositories/SearchIndexRepository');
jest.mock('../../../src/infrastructure/audit/AuditService');
jest.mock('../../../src/application/services/IndexingService');

import { SearchIndexRepository } from '../../../src/infrastructure/repositories/SearchIndexRepository';
import { AuditService } from '../../../src/infrastructure/audit/AuditService';
import { IndexingService } from '../../../src/application/services/IndexingService';

const mockFindByOwnerId = jest.fn();
const mockDeleteByOwnerId = jest.fn();
const mockSave = jest.fn();

(SearchIndexRepository as jest.Mock).mockImplementation(() => {
  return {
    findByOwnerId: mockFindByOwnerId,
    deleteByOwnerId: mockDeleteByOwnerId,
    save: mockSave,
  };
});

const mockLogDsrOperation = jest.fn();

(AuditService as jest.Mock).mockImplementation(() => {
  return {
    logDsrOperation: mockLogDsrOperation,
  };
});

(IndexingService as jest.Mock).mockImplementation(() => {
  return {};
});

describe('DsrService', () => {
  let dsrService: DsrService;

  beforeEach(() => {
    dsrService = new DsrService();
    mockFindByOwnerId.mockClear();
    mockDeleteByOwnerId.mockClear();
    mockSave.mockClear();
    mockLogDsrOperation.mockClear();
  });

  describe('exportUserData', () => {
    it('should export user data', async () => {
      const mockUserData: SearchIndex[] = [
        {
          id: '1',
          canonicalId: '1',
          type: 'post',
          text: 'Test post',
          ownerId: 'user123',
        } as SearchIndex,
      ];
      
      mockFindByOwnerId.mockResolvedValue(mockUserData);

      const result = await dsrService.exportUserData('user123');

      expect(mockFindByOwnerId).toHaveBeenCalledWith('user123');
      expect(result).toEqual(mockUserData);
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'export');
    });

    it('should handle export errors', async () => {
      const error = new Error('Export failed');
      mockFindByOwnerId.mockRejectedValue(error);

      await expect(dsrService.exportUserData('user123')).rejects.toThrow('Export failed');
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'export_failed');
    });
  });

  describe('deleteUserData', () => {
    it('should delete user data', async () => {
      const mockUserData: SearchIndex[] = [
        {
          id: '1',
          canonicalId: '1',
          type: 'post',
          text: 'Test post',
          ownerId: 'user123',
        } as SearchIndex,
      ];
      
      mockFindByOwnerId.mockResolvedValue(mockUserData);
      mockDeleteByOwnerId.mockResolvedValue(1);

      const result = await dsrService.deleteUserData('user123');

      expect(mockFindByOwnerId).toHaveBeenCalledWith('user123');
      expect(mockDeleteByOwnerId).toHaveBeenCalledWith('user123');
      expect(result).toBe(1);
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'delete');
    });

    it('should handle delete errors', async () => {
      const error = new Error('Delete failed');
      mockFindByOwnerId.mockResolvedValue([]);
      mockDeleteByOwnerId.mockRejectedValue(error);

      await expect(dsrService.deleteUserData('user123')).rejects.toThrow('Delete failed');
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'delete_failed');
    });
  });

  describe('anonymizeUserData', () => {
    it('should anonymize user data', async () => {
      const mockUserData: SearchIndex[] = [
        {
          id: '1',
          canonicalId: '1',
          type: 'post',
          text: 'Test post',
          ownerId: 'user123',
          metadata: {},
        } as SearchIndex,
      ];
      
      mockFindByOwnerId.mockResolvedValue(mockUserData);
      mockSave.mockResolvedValue({});

      const result = await dsrService.anonymizeUserData('user123');

      expect(mockFindByOwnerId).toHaveBeenCalledWith('user123');
      expect(mockSave).toHaveBeenCalled();
      expect(result).toBe(1);
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'anonymize');
    });

    it('should handle anonymize errors', async () => {
      const error = new Error('Anonymize failed');
      mockFindByOwnerId.mockRejectedValue(error);

      await expect(dsrService.anonymizeUserData('user123')).rejects.toThrow('Anonymize failed');
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'anonymize_failed');
    });
  });

  describe('userDataExists', () => {
    it('should check if user data exists', async () => {
      const mockUserData: SearchIndex[] = [
        {
          id: '1',
          canonicalId: '1',
          type: 'post',
          text: 'Test post',
          ownerId: 'user123',
        } as SearchIndex,
      ];
      
      mockFindByOwnerId.mockResolvedValue(mockUserData);

      const result = await dsrService.userDataExists('user123');

      expect(mockFindByOwnerId).toHaveBeenCalledWith('user123');
      expect(result).toBe(true);
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'check_exists');
    });

    it('should handle check errors', async () => {
      const error = new Error('Check failed');
      mockFindByOwnerId.mockRejectedValue(error);

      await expect(dsrService.userDataExists('user123')).rejects.toThrow('Check failed');
      expect(mockLogDsrOperation).toHaveBeenCalledWith('user123', 'check_exists_failed');
    });
  });
});