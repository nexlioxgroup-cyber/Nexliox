import { EmbeddingConsistencyService } from '../../../src/application/services/EmbeddingConsistencyService';
import { EmbeddingConsistencyCheck, EmbeddingConsistencyDetail, EmbeddingSample } from '../../../src/domain/models/EmbeddingConsistency';

// Mock the database pool
const mockPool = {};

// Mock the repositories and services
jest.mock('../../../src/infrastructure/repositories/EmbeddingConsistencyRepository');
jest.mock('../../../src/infrastructure/clients/AiGatewayClient');

import { EmbeddingConsistencyRepository } from '../../../src/infrastructure/repositories/EmbeddingConsistencyRepository';
import { AiGatewayClient } from '../../../src/infrastructure/clients/AiGatewayClient';

const mockCreateConsistencyCheck = jest.fn();
const mockGetConsistencyCheck = jest.fn();
const mockUpdateConsistencyCheck = jest.fn();
const mockCreateConsistencyDetail = jest.fn();
const mockGetConsistencyDetails = jest.fn();
const mockGetEmbeddingSamples = jest.fn();
const mockCreateEmbeddingSample = jest.fn();

(EmbeddingConsistencyRepository as jest.Mock).mockImplementation(() => {
  return {
    createConsistencyCheck: mockCreateConsistencyCheck,
    getConsistencyCheck: mockGetConsistencyCheck,
    updateConsistencyCheck: mockUpdateConsistencyCheck,
    createConsistencyDetail: mockCreateConsistencyDetail,
    getConsistencyDetails: mockGetConsistencyDetails,
    getEmbeddingSamples: mockGetEmbeddingSamples,
    createEmbeddingSample: mockCreateEmbeddingSample,
  };
});

const mockGenerateEmbeddings = jest.fn();

(AiGatewayClient as jest.Mock).mockImplementation(() => {
  return {
    generateEmbeddings: mockGenerateEmbeddings,
  };
});

describe('EmbeddingConsistencyService', () => {
  let embeddingConsistencyService: EmbeddingConsistencyService;

  beforeEach(() => {
    embeddingConsistencyService = new EmbeddingConsistencyService(mockPool as any);
    mockCreateConsistencyCheck.mockClear();
    mockGetConsistencyCheck.mockClear();
    mockUpdateConsistencyCheck.mockClear();
    mockCreateConsistencyDetail.mockClear();
    mockGetConsistencyDetails.mockClear();
    mockGetEmbeddingSamples.mockClear();
    mockCreateEmbeddingSample.mockClear();
    mockGenerateEmbeddings.mockClear();
  });

  describe('createConsistencyCheck', () => {
    it('should create a new embedding consistency check', async () => {
      const mockSamples: EmbeddingSample[] = [
        {
          id: 'sample-1',
          text: 'Test text',
          metadata: {},
          createdAt: new Date(),
        },
      ];
      
      mockGetEmbeddingSamples.mockResolvedValue(mockSamples);
      
      const mockCheck: EmbeddingConsistencyCheck = {
        id: 'check-1',
        modelName: 'test-model',
        modelVersion: '1.0',
        status: 'pending',
        startTime: new Date(),
        totalSamples: 1,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        details: [],
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockCreateConsistencyCheck.mockResolvedValue(mockCheck);

      const result = await embeddingConsistencyService.createConsistencyCheck(
        'test-model',
        '1.0',
        undefined,
        undefined,
        0.95,
        'user123'
      );

      expect(mockGetEmbeddingSamples).toHaveBeenCalledWith(1000);
      expect(mockCreateConsistencyCheck).toHaveBeenCalledWith({
        modelName: 'test-model',
        modelVersion: '1.0',
        referenceModelName: undefined,
        referenceModelVersion: undefined,
        status: 'pending',
        startTime: expect.any(Date),
        totalSamples: 1,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        createdBy: 'user123',
      });
      
      expect(result).toEqual(mockCheck);
    });
  });

  describe('startConsistencyCheck', () => {
    it('should start an embedding consistency check', async () => {
      const mockCheck: EmbeddingConsistencyCheck = {
        id: 'check-1',
        modelName: 'test-model',
        modelVersion: '1.0',
        status: 'pending',
        startTime: new Date(),
        totalSamples: 1,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        details: [],
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetConsistencyCheck.mockResolvedValue(mockCheck);
      mockUpdateConsistencyCheck.mockResolvedValue({
        ...mockCheck,
        status: 'running',
        updatedAt: new Date(),
      });

      const result = await embeddingConsistencyService.startConsistencyCheck('check-1');

      expect(mockGetConsistencyCheck).toHaveBeenCalledWith('check-1');
      expect(mockUpdateConsistencyCheck).toHaveBeenCalled();
      expect(result.status).toBe('running');
    });

    it('should throw an error if check is not found', async () => {
      mockGetConsistencyCheck.mockResolvedValue(null);

      await expect(embeddingConsistencyService.startConsistencyCheck('check-1')).rejects.toThrow('Embedding consistency check check-1 not found');
    });

    it('should throw an error if check is not pending', async () => {
      const mockCheck: EmbeddingConsistencyCheck = {
        id: 'check-1',
        modelName: 'test-model',
        modelVersion: '1.0',
        status: 'running',
        startTime: new Date(),
        totalSamples: 1,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        details: [],
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetConsistencyCheck.mockResolvedValue(mockCheck);

      await expect(embeddingConsistencyService.startConsistencyCheck('check-1')).rejects.toThrow('Embedding consistency check check-1 is not in pending status');
    });
  });

  describe('getConsistencyCheck', () => {
    it('should get an embedding consistency check', async () => {
      const mockCheck: EmbeddingConsistencyCheck = {
        id: 'check-1',
        modelName: 'test-model',
        modelVersion: '1.0',
        status: 'pending',
        startTime: new Date(),
        totalSamples: 1,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        details: [],
        createdBy: 'user123',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockGetConsistencyCheck.mockResolvedValue(mockCheck);

      const result = await embeddingConsistencyService.getConsistencyCheck('check-1');

      expect(mockGetConsistencyCheck).toHaveBeenCalledWith('check-1');
      expect(result).toEqual(mockCheck);
    });

    it('should return null if check is not found', async () => {
      mockGetConsistencyCheck.mockResolvedValue(null);

      const result = await embeddingConsistencyService.getConsistencyCheck('check-1');

      expect(result).toBeNull();
    });
  });

  describe('getConsistencyDetails', () => {
    it('should get embedding consistency details', async () => {
      const mockDetails: EmbeddingConsistencyDetail[] = [
        {
          id: 'detail-1',
          consistencyCheckId: 'check-1',
          sampleId: 'sample-1',
          referenceEmbedding: [0.1, 0.2, 0.3],
          testEmbedding: [0.1, 0.2, 0.3],
          similarity: 1.0,
          status: 'processed',
          processedAt: new Date(),
        },
      ];
      
      mockGetConsistencyDetails.mockResolvedValue(mockDetails);

      const result = await embeddingConsistencyService.getConsistencyDetails('check-1');

      expect(mockGetConsistencyDetails).toHaveBeenCalledWith('check-1', undefined);
      expect(result).toEqual(mockDetails);
    });
  });

  describe('addEmbeddingSample', () => {
    it('should add an embedding sample', async () => {
      const mockSample: EmbeddingSample = {
        id: 'sample-1',
        text: 'Test text',
        metadata: { category: 'test' },
        createdAt: new Date(),
      };
      
      mockCreateEmbeddingSample.mockResolvedValue(mockSample);

      const result = await embeddingConsistencyService.addEmbeddingSample('Test text', { category: 'test' });

      expect(mockCreateEmbeddingSample).toHaveBeenCalledWith({
        text: 'Test text',
        metadata: { category: 'test' },
      });
      
      expect(result).toEqual(mockSample);
    });
  });

  describe('getEmbeddingSamples', () => {
    it('should get embedding samples', async () => {
      const mockSamples: EmbeddingSample[] = [
        {
          id: 'sample-1',
          text: 'Test text',
          metadata: {},
          createdAt: new Date(),
        },
      ];
      
      mockGetEmbeddingSamples.mockResolvedValue(mockSamples);

      const result = await embeddingConsistencyService.getEmbeddingSamples(100);

      expect(mockGetEmbeddingSamples).toHaveBeenCalledWith(100);
      expect(result).toEqual(mockSamples);
    });
  });

  describe('calculateCosineSimilarity', () => {
    it('should calculate cosine similarity between two vectors', () => {
      // Access private method through reflection
      const vectorA = [1, 0, 0];
      const vectorB = [0, 1, 0];
      const similarity = (embeddingConsistencyService as any).calculateCosineSimilarity(vectorA, vectorB);
      
      expect(similarity).toBeCloseTo(0);
    });

    it('should return 1 for identical vectors', () => {
      const vectorA = [1, 2, 3];
      const vectorB = [1, 2, 3];
      const similarity = (embeddingConsistencyService as any).calculateCosineSimilarity(vectorA, vectorB);
      
      expect(similarity).toBeCloseTo(1);
    });

    it('should throw an error for vectors of different lengths', () => {
      const vectorA = [1, 2, 3];
      const vectorB = [1, 2];
      
      expect(() => {
        (embeddingConsistencyService as any).calculateCosineSimilarity(vectorA, vectorB);
      }).toThrow('Vectors must have the same length');
    });
  });
});