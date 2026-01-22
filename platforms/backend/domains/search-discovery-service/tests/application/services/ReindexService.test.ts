import { ReindexService } from '../../../src/application/services/ReindexService';
import { ReindexOperation, ReindexItem, RollbackOperation } from '../../../src/domain/models/ReindexOperation';

// Mock the database pool
const mockPool = {};

// Mock the repositories and services
jest.mock('../../../src/infrastructure/repositories/ReindexOperationRepository');
jest.mock('../../../src/infrastructure/repositories/SearchIndexRepository');
jest.mock('../../../src/application/services/IndexingService');

import { ReindexOperationRepository } from '../../../src/infrastructure/repositories/ReindexOperationRepository';
import { SearchIndexRepository } from '../../../src/infrastructure/repositories/SearchIndexRepository';
import { IndexingService } from '../../../src/application/services/IndexingService';

const mockCreateReindexOperation = jest.fn();
const mockGetReindexOperation = jest.fn();
const mockUpdateReindexOperation = jest.fn();
const mockGetReindexItems = jest.fn();
const mockCreateRollbackOperation = jest.fn();
const mockGetRollbackOperation = jest.fn();
const mockUpdateRollbackOperation = jest.fn();

(ReindexOperationRepository as jest.Mock).mockImplementation(() => {
  return {
    createReindexOperation: mockCreateReindexOperation,
    getReindexOperation: mockGetReindexOperation,
    updateReindexOperation: mockUpdateReindexOperation,
    getReindexItems: mockGetReindexItems,
    createRollbackOperation: mockCreateRollbackOperation,
    getRollbackOperation: mockGetRollbackOperation,
    updateRollbackOperation: mockUpdateRollbackOperation,
  };
});

(SearchIndexRepository as jest.Mock).mockImplementation(() => {
  return {};
});

(IndexingService as jest.Mock).mockImplementation(() => {
  return {};
});

describe('ReindexService', () => {
  let reindexService: ReindexService;

  beforeEach(() => {
    reindexService = new ReindexService(mockPool as any);
    mockCreateReindexOperation.mockClear();
    mockGetReindexOperation.mockClear();
    mockUpdateReindexOperation.mockClear();
    mockGetReindexItems.mockClear();
    mockCreateRollbackOperation.mockClear();
    mockGetRollbackOperation.mockClear();
    mockUpdateRollbackOperation.mockClear();
  });

  describe('createReindexOperation', () => {
    it('should create a new reindex operation', async () => {
      const mockOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockCreateReindexOperation.mockResolvedValue(mockOperation);

      const result = await reindexService.createReindexOperation('posts', 'user123');

      expect(mockCreateReindexOperation).toHaveBeenCalledWith({
        contentType: 'posts',
        status: 'pending',
        startTime: expect.any(Date),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
      });
      
      expect(result).toEqual(mockOperation);
    });
  });

  describe('startReindexOperation', () => {
    it('should start a reindex operation', async () => {
      const mockOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOperation);
      mockUpdateReindexOperation.mockResolvedValue({
        ...mockOperation,
        status: 'in_progress',
        updatedAt: new Date(),
      });

      const result = await reindexService.startReindexOperation('op-1');

      expect(mockGetReindexOperation).toHaveBeenCalledWith('op-1');
      expect(mockUpdateReindexOperation).toHaveBeenCalled();
      expect(result.status).toBe('in_progress');
    });

    it('should throw an error if operation is not found', async () => {
      mockGetReindexOperation.mockResolvedValue(null);

      await expect(reindexService.startReindexOperation('op-1')).rejects.toThrow('Reindex operation op-1 not found');
    });

    it('should throw an error if operation is not pending', async () => {
      const mockOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'in_progress',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOperation);

      await expect(reindexService.startReindexOperation('op-1')).rejects.toThrow('Reindex operation op-1 is not in pending status');
    });
  });

  describe('getReindexOperation', () => {
    it('should get a reindex operation', async () => {
      const mockOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOperation);

      const result = await reindexService.getReindexOperation('op-1');

      expect(mockGetReindexOperation).toHaveBeenCalledWith('op-1');
      expect(result).toEqual(mockOperation);
    });

    it('should return null if operation is not found', async () => {
      mockGetReindexOperation.mockResolvedValue(null);

      const result = await reindexService.getReindexOperation('op-1');

      expect(result).toBeNull();
    });
  });

  describe('getReindexItems', () => {
    it('should get reindex items', async () => {
      const mockItems: ReindexItem[] = [
        {
          id: 'item-1',
          reindexOperationId: 'op-1',
          contentId: 'content-1',
          status: 'pending',
          retries: 0,
        },
      ];
      
      mockGetReindexItems.mockResolvedValue(mockItems);

      const result = await reindexService.getReindexItems('op-1');

      expect(mockGetReindexItems).toHaveBeenCalledWith('op-1', undefined);
      expect(result).toEqual(mockItems);
    });
  });

  describe('createRollbackOperation', () => {
    it('should create a rollback operation', async () => {
      const mockOriginalOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'completed',
        startTime: new Date(),
        endTime: new Date(),
        progress: 100,
        totalItems: 1000,
        processedItems: 1000,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      const mockRollbackOperation: RollbackOperation = {
        id: 'rollback-1',
        originalReindexOperationId: 'op-1',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOriginalOperation);
      mockCreateRollbackOperation.mockResolvedValue(mockRollbackOperation);
      mockUpdateReindexOperation.mockResolvedValue({
        ...mockOriginalOperation,
        rollbackOperationId: 'rollback-1',
        updatedAt: new Date(),
      });

      const result = await reindexService.createRollbackOperation('op-1', 'user123');

      expect(mockGetReindexOperation).toHaveBeenCalledWith('op-1');
      expect(mockCreateRollbackOperation).toHaveBeenCalled();
      expect(result).toEqual(mockRollbackOperation);
    });

    it('should throw an error if original operation is not found', async () => {
      mockGetReindexOperation.mockResolvedValue(null);

      await expect(reindexService.createRollbackOperation('op-1', 'user123')).rejects.toThrow('Reindex operation op-1 not found');
    });

    it('should throw an error if original operation is not completed', async () => {
      const mockOriginalOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'in_progress',
        startTime: new Date(),
        progress: 50,
        totalItems: 1000,
        processedItems: 500,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOriginalOperation);

      await expect(reindexService.createRollbackOperation('op-1', 'user123')).rejects.toThrow('Reindex operation op-1 is not completed and cannot be rolled back');
    });
  });

  describe('startRollbackOperation', () => {
    it('should start a rollback operation', async () => {
      const mockRollbackOperation: RollbackOperation = {
        id: 'rollback-1',
        originalReindexOperationId: 'op-1',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetRollbackOperation.mockResolvedValue(mockRollbackOperation);
      mockUpdateRollbackOperation.mockResolvedValue({
        ...mockRollbackOperation,
        status: 'in_progress',
        updatedAt: new Date(),
      });

      const result = await reindexService.startRollbackOperation('rollback-1');

      expect(mockGetRollbackOperation).toHaveBeenCalledWith('rollback-1');
      expect(mockUpdateRollbackOperation).toHaveBeenCalled();
      expect(result.status).toBe('in_progress');
    });

    it('should throw an error if rollback operation is not found', async () => {
      mockGetRollbackOperation.mockResolvedValue(null);

      await expect(reindexService.startRollbackOperation('rollback-1')).rejects.toThrow('Rollback operation rollback-1 not found');
    });

    it('should throw an error if rollback operation is not pending', async () => {
      const mockRollbackOperation: RollbackOperation = {
        id: 'rollback-1',
        originalReindexOperationId: 'op-1',
        status: 'in_progress',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetRollbackOperation.mockResolvedValue(mockRollbackOperation);

      await expect(reindexService.startRollbackOperation('rollback-1')).rejects.toThrow('Rollback operation rollback-1 is not in pending status');
    });
  });

  describe('getRollbackOperation', () => {
    it('should get a rollback operation', async () => {
      const mockRollbackOperation: RollbackOperation = {
        id: 'rollback-1',
        originalReindexOperationId: 'op-1',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetRollbackOperation.mockResolvedValue(mockRollbackOperation);

      const result = await reindexService.getRollbackOperation('rollback-1');

      expect(mockGetRollbackOperation).toHaveBeenCalledWith('rollback-1');
      expect(result).toEqual(mockRollbackOperation);
    });

    it('should return null if rollback operation is not found', async () => {
      mockGetRollbackOperation.mockResolvedValue(null);

      const result = await reindexService.getRollbackOperation('rollback-1');

      expect(result).toBeNull();
    });
  });

  describe('cancelReindexOperation', () => {
    it('should cancel a reindex operation', async () => {
      const mockOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'in_progress',
        startTime: new Date(),
        progress: 50,
        totalItems: 1000,
        processedItems: 500,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOperation);
      mockUpdateReindexOperation.mockResolvedValue({
        ...mockOperation,
        status: 'failed',
        endTime: expect.any(Date),
        updatedAt: expect.any(Date),
      });

      const result = await reindexService.cancelReindexOperation('op-1');

      expect(mockGetReindexOperation).toHaveBeenCalledWith('op-1');
      expect(mockUpdateReindexOperation).toHaveBeenCalled();
      expect(result.status).toBe('failed');
    });

    it('should throw an error if operation is not found', async () => {
      mockGetReindexOperation.mockResolvedValue(null);

      await expect(reindexService.cancelReindexOperation('op-1')).rejects.toThrow('Reindex operation op-1 not found');
    });

    it('should throw an error if operation is not in progress', async () => {
      const mockOperation: ReindexOperation = {
        id: 'op-1',
        contentType: 'posts',
        status: 'pending',
        startTime: new Date(),
        progress: 0,
        totalItems: 1000,
        processedItems: 0,
        failedItems: 0,
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetReindexOperation.mockResolvedValue(mockOperation);

      await expect(reindexService.cancelReindexOperation('op-1')).rejects.toThrow('Reindex operation op-1 is not in progress and cannot be canceled');
    });
  });
});