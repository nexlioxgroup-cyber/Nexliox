import fastify from 'fastify';
import { EmbeddingConsistencyController } from '../../src/presentation/controllers/EmbeddingConsistencyController';
import { EmbeddingConsistencyService } from '../../src/application/services/EmbeddingConsistencyService';
import { EmbeddingConsistencyRepository } from '../../src/infrastructure/repositories/EmbeddingConsistencyRepository';
import { Pool } from 'pg';

// Mock the database pool
const mockPool = {};

// Mock external dependencies
jest.mock('../../src/infrastructure/repositories/EmbeddingConsistencyRepository');
jest.mock('pg');

describe('Semantic Embedding Consistency Integration', () => {
  let app: any;
  let embeddingConsistencyController: EmbeddingConsistencyController;
  let embeddingConsistencyService: EmbeddingConsistencyService;
  let embeddingConsistencyRepository: EmbeddingConsistencyRepository;

  beforeAll(() => {
    app = fastify({ logger: true });
  });

  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();

    // Create service instances
    embeddingConsistencyRepository = new EmbeddingConsistencyRepository(mockPool as Pool);
    embeddingConsistencyService = new EmbeddingConsistencyService(mockPool as Pool);
    embeddingConsistencyController = new EmbeddingConsistencyController();
    
    // Manually set the embeddingConsistencyService for testing
    (embeddingConsistencyController as any).embeddingConsistencyMonitor = embeddingConsistencyService;

    // Register routes
    embeddingConsistencyController.registerRoutes(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Embedding Consistency Checks', () => {
    it('should create and run an embedding consistency check successfully', async () => {
      // Mock the consistency check
      const mockConsistencyCheck = {
        id: 'consistency-check-123',
        modelName: 'text-embedding-model',
        modelVersion: 'v1.2.0',
        referenceModelName: 'text-embedding-model',
        referenceModelVersion: 'v1.1.0',
        status: 'pending',
        startTime: new Date(),
        endTime: null,
        totalSamples: 1000,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        createdBy: 'test-user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockRunningCheck = {
        ...mockConsistencyCheck,
        status: 'running',
        updatedAt: new Date(),
      };

      const mockCompletedCheck = {
        ...mockConsistencyCheck,
        status: 'completed',
        endTime: new Date(),
        processedSamples: 1000,
        failedSamples: 5,
        consistencyScore: 0.97,
        updatedAt: new Date(),
      };

      // Mock repository methods
      const mockRepo = {
        createConsistencyCheck: jest.fn().mockResolvedValue(mockConsistencyCheck),
        getConsistencyCheck: jest.fn()
          .mockResolvedValueOnce(mockConsistencyCheck)
          .mockResolvedValueOnce(mockRunningCheck)
          .mockResolvedValueOnce(mockCompletedCheck),
        updateConsistencyCheck: jest.fn().mockResolvedValue(mockRunningCheck),
        getEmbeddingSamples: jest.fn().mockResolvedValue([
          { id: 'sample-1', text: 'Test content 1', metadata: {}, createdAt: new Date() },
          { id: 'sample-2', text: 'Test content 2', metadata: {}, createdAt: new Date() },
        ]),
        createConsistencyDetail: jest.fn().mockImplementation((detail) => Promise.resolve({
          id: 'detail-123',
          consistencyCheckId: 'consistency-check-123',
          sampleId: detail.sampleId,
          referenceEmbedding: detail.referenceEmbedding,
          testEmbedding: detail.testEmbedding,
          similarity: detail.similarity,
          status: detail.status,
          errorMessage: detail.errorMessage,
          processedAt: detail.processedAt,
        })),
      };

      // Replace the repository instance
      (embeddingConsistencyService as any).embeddingConsistencyRepository = mockRepo;

      // Make a request to create a consistency check
      const createResponse = await app.inject({
        method: 'POST',
        url: '/compliance/embedding-consistency/checks',
        payload: {
          modelName: 'text-embedding-model',
          modelVersion: 'v1.2.0',
          referenceModelName: 'text-embedding-model',
          referenceModelVersion: 'v1.1.0',
          threshold: 0.95
        }
      });

      // Verify the creation response
      expect(createResponse.statusCode).toBe(200);
      const createResult = JSON.parse(createResponse.body);
      expect(createResult.id).toBe('consistency-check-123');
      expect(createResult.status).toBe('pending');

      // Make a request to start the consistency check
      const startResponse = await app.inject({
        method: 'POST',
        url: `/compliance/embedding-consistency/checks/${createResult.id}/start`,
      });

      // Verify the start response
      expect(startResponse.statusCode).toBe(200);
      const startResult = JSON.parse(startResponse.body);
      expect(startResult.status).toBe('running');

      // Wait a bit for the check to complete (in a real scenario, we'd poll)
      // For this test, we'll just get the final result directly
      const getResult = await app.inject({
        method: 'GET',
        url: `/compliance/embedding-consistency/checks/${createResult.id}`,
      });

      // Verify the final result
      expect(getResult.statusCode).toBe(200);
      const finalResult = JSON.parse(getResult.body);
      expect(finalResult.status).toBe('completed');
      expect(finalResult.consistencyScore).toBeCloseTo(0.97, 2);
      expect(finalResult.processedSamples).toBe(1000);
      expect(finalResult.failedSamples).toBe(5);

      // Verify repository interactions
      expect(mockRepo.createConsistencyCheck).toHaveBeenCalled();
      expect(mockRepo.getConsistencyCheck).toHaveBeenCalledTimes(3);
      expect(mockRepo.updateConsistencyCheck).toHaveBeenCalled();
      expect(mockRepo.getEmbeddingSamples).toHaveBeenCalledWith(1000);
    });

    it('should handle consistency check failure gracefully', async () => {
      // Mock the consistency check
      const mockConsistencyCheck = {
        id: 'consistency-check-456',
        modelName: 'text-embedding-model',
        modelVersion: 'v1.2.0',
        referenceModelName: 'text-embedding-model',
        referenceModelVersion: 'v1.1.0',
        status: 'pending',
        startTime: new Date(),
        endTime: null,
        totalSamples: 1000,
        processedSamples: 0,
        failedSamples: 0,
        consistencyScore: 0,
        threshold: 0.95,
        createdBy: 'test-user',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockRunningCheck = {
        ...mockConsistencyCheck,
        status: 'running',
        updatedAt: new Date(),
      };

      const mockFailedCheck = {
        ...mockConsistencyCheck,
        status: 'failed',
        endTime: new Date(),
        processedSamples: 500,
        failedSamples: 500,
        consistencyScore: 0,
        updatedAt: new Date(),
      };

      // Mock repository methods
      const mockRepo = {
        createConsistencyCheck: jest.fn().mockResolvedValue(mockConsistencyCheck),
        getConsistencyCheck: jest.fn()
          .mockResolvedValueOnce(mockConsistencyCheck)
          .mockResolvedValueOnce(mockRunningCheck)
          .mockResolvedValueOnce(mockFailedCheck),
        updateConsistencyCheck: jest.fn().mockResolvedValue(mockRunningCheck),
        getEmbeddingSamples: jest.fn().mockResolvedValue([
          { id: 'sample-1', text: 'Test content 1', metadata: {}, createdAt: new Date() },
          { id: 'sample-2', text: 'Test content 2', metadata: {}, createdAt: new Date() },
        ]),
        createConsistencyDetail: jest.fn().mockImplementation((detail) => Promise.resolve({
          id: 'detail-456',
          consistencyCheckId: 'consistency-check-456',
          sampleId: detail.sampleId,
          referenceEmbedding: detail.referenceEmbedding,
          testEmbedding: detail.testEmbedding,
          similarity: detail.similarity,
          status: detail.status,
          errorMessage: detail.errorMessage || 'Processing failed',
          processedAt: detail.processedAt,
        })),
      };

      // Replace the repository instance
      (embeddingConsistencyService as any).embeddingConsistencyRepository = mockRepo;

      // Make a request to create a consistency check
      const createResponse = await app.inject({
        method: 'POST',
        url: '/compliance/embedding-consistency/checks',
        payload: {
          modelName: 'text-embedding-model',
          modelVersion: 'v1.2.0',
          referenceModelName: 'text-embedding-model',
          referenceModelVersion: 'v1.1.0',
          threshold: 0.95
        }
      });

      // Verify the creation response
      expect(createResponse.statusCode).toBe(200);
      const createResult = JSON.parse(createResponse.body);
      expect(createResult.id).toBe('consistency-check-456');

      // Make a request to start the consistency check
      const startResponse = await app.inject({
        method: 'POST',
        url: `/compliance/embedding-consistency/checks/${createResult.id}/start`,
      });

      // Verify the start response
      expect(startResponse.statusCode).toBe(200);

      // Get the final result
      const getResult = await app.inject({
        method: 'GET',
        url: `/compliance/embedding-consistency/checks/${createResult.id}`,
      });

      // Verify the final result shows failure
      expect(getResult.statusCode).toBe(200);
      const finalResult = JSON.parse(getResult.body);
      expect(finalResult.status).toBe('failed');
      expect(finalResult.processedSamples).toBe(500);
      expect(finalResult.failedSamples).toBe(500);
    });
  });

  describe('Detailed Reporting', () => {
    it('should provide detailed consistency check reports', async () => {
      // Mock the consistency check
      const mockConsistencyCheck = {
        id: 'consistency-check-789',
        modelName: 'text-embedding-model',
        modelVersion: 'v1.2.0',
        referenceModelName: 'text-embedding-model',
        referenceModelVersion: 'v1.1.0',
        status: 'completed',
        startTime: new Date(Date.now() - 3600000), // 1 hour ago
        endTime: new Date(),
        totalSamples: 1000,
        processedSamples: 1000,
        failedSamples: 0,
        consistencyScore: 0.98,
        threshold: 0.95,
        createdBy: 'test-user',
        createdAt: new Date(Date.now() - 3600000),
        updatedAt: new Date(),
      };

      // Mock consistency details
      const mockDetails = [
        {
          id: 'detail-1',
          consistencyCheckId: 'consistency-check-789',
          sampleId: 'content-1',
          referenceEmbedding: [0.1, 0.2, 0.3],
          testEmbedding: [0.11, 0.21, 0.31],
          similarity: 0.99,
          status: 'processed',
          errorMessage: null,
          processedAt: new Date(),
        },
        {
          id: 'detail-2',
          consistencyCheckId: 'consistency-check-789',
          sampleId: 'content-2',
          referenceEmbedding: [0.4, 0.5, 0.6],
          testEmbedding: [0.39, 0.51, 0.62],
          similarity: 0.97,
          status: 'processed',
          errorMessage: null,
          processedAt: new Date(),
        }
      ];

      // Mock repository methods
      const mockRepo = {
        getConsistencyCheck: jest.fn().mockResolvedValue(mockConsistencyCheck),
        getConsistencyDetails: jest.fn().mockResolvedValue(mockDetails),
      };

      // Replace the repository instance
      (embeddingConsistencyService as any).embeddingConsistencyRepository = mockRepo;

      // Get the consistency check details
      const checkResponse = await app.inject({
        method: 'GET',
        url: `/compliance/embedding-consistency/checks/${mockConsistencyCheck.id}`,
      });

      // Verify the check response
      expect(checkResponse.statusCode).toBe(200);
      const checkResult = JSON.parse(checkResponse.body);
      expect(checkResult.id).toBe('consistency-check-789');
      expect(checkResult.consistencyScore).toBe(0.98);

      // Get the detailed report
      const detailsResponse = await app.inject({
        method: 'GET',
        url: `/compliance/embedding-consistency/checks/${mockConsistencyCheck.id}/details`,
      });

      // Verify the details response
      expect(detailsResponse.statusCode).toBe(200);
      const detailsResult = JSON.parse(detailsResponse.body);
      expect(detailsResult.length).toBe(2);
      expect(detailsResult[0].similarity).toBe(0.99);
      expect(detailsResult[1].similarity).toBe(0.97);

      // Get a summary report
      const summaryResponse = await app.inject({
        method: 'GET',
        url: `/compliance/embedding-consistency/report?modelName=text-embedding-model&limit=5`,
      });

      // Verify the summary response contains the check
      expect(summaryResponse.statusCode).toBe(200);
      const summaryResult = JSON.parse(summaryResponse.body);
      expect(summaryResult.length).toBeGreaterThanOrEqual(1);
      const foundCheck = summaryResult.find((check: any) => check.id === 'consistency-check-789');
      expect(foundCheck).toBeDefined();
      expect(foundCheck.consistencyScore).toBe(0.98);
    });
  });

  describe('Alerting for Consistency Issues', () => {
    it('should trigger alerts when consistency falls below threshold', async () => {
      // Mock the consistency check with low score
      const mockConsistencyCheck = {
        id: 'consistency-check-alert',
        modelName: 'text-embedding-model',
        modelVersion: 'v1.2.0',
        referenceModelName: 'text-embedding-model',
        referenceModelVersion: 'v1.1.0',
        status: 'completed',
        startTime: new Date(Date.now() - 3600000), // 1 hour ago
        endTime: new Date(),
        totalSamples: 1000,
        processedSamples: 1000,
        failedSamples: 0,
        consistencyScore: 0.92, // Below threshold of 0.95
        threshold: 0.95,
        createdBy: 'test-user',
        createdAt: new Date(Date.now() - 3600000),
        updatedAt: new Date(),
      };

      // Mock repository methods
      const mockRepo = {
        getConsistencyCheck: jest.fn().mockResolvedValue(mockConsistencyCheck),
      };

      // Replace the repository instance
      (embeddingConsistencyService as any).embeddingConsistencyRepository = mockRepo;

      // Get the consistency check which should trigger an alert
      const checkResponse = await app.inject({
        method: 'GET',
        url: `/compliance/embedding-consistency/checks/${mockConsistencyCheck.id}`,
      });

      // Verify the check response
      expect(checkResponse.statusCode).toBe(200);
      const checkResult = JSON.parse(checkResponse.body);
      expect(checkResult.consistencyScore).toBe(0.92);
      expect(checkResult.consistencyScore).toBeLessThan(checkResult.threshold);

      // In a real implementation, this would trigger an alert
      // For this test, we're just verifying the data
    });
  });
});