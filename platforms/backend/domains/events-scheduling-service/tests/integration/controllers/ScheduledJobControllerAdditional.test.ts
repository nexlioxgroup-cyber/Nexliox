import { FastifyInstance } from 'fastify';
import { bootstrap } from '../../../src/bootstrap/server';
import { ScheduledJobService } from '../../../src/application/services/ScheduledJobService';
import { ScheduledJob, JobStatus } from '../../../src/domain/models/ScheduledJob';

// Mock the ScheduledJobService
jest.mock('../../../src/application/services/ScheduledJobServiceImpl');

// Mock database
jest.mock('pg', () => {
  const mockQuery = jest.fn();
  const mPool = {
    query: mockQuery,
    connect: jest.fn(),
    end: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('ScheduledJobController - Additional Tests', () => {
  let app: any;
  let mockScheduledJobService: jest.Mocked<ScheduledJobService>;

  // Helper function to generate JWT token for testing
  const generateTestToken = () => {
    // Use the app's JWT plugin to generate a valid token
    return app.jwt.sign({
      sub: 'test-user-123',
      roles: ['user']
    });
  };

  beforeAll(async () => {
    // Mock environment variables
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST = 'localhost';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT = '5432';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME = 'test_db';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER = 'test_user';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD = 'test_password';
    process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET = 'test_secret';

    // Create a mock scheduled job service
    mockScheduledJobService = {
      getJob: jest.fn(),
      getJobByIdempotencyToken: jest.fn(),
      getJobsByStatus: jest.fn(),
      getJobsScheduledBefore: jest.fn(),
      createJob: jest.fn(),
      updateJob: jest.fn(),
      deleteJob: jest.fn(),
      executeJob: jest.fn(),
      cancelJob: jest.fn()
    } as any;

    // Mock the ScheduledJobServiceImpl to return our mock
    const { ScheduledJobServiceImpl } = require('../../../src/application/services/ScheduledJobServiceImpl');
    ScheduledJobServiceImpl.mockImplementation(() => mockScheduledJobService);

    app = await bootstrap();
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    // Clean up environment variables
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET;
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('POST /scheduler/schedule - Validation Error Cases', () => {
    it('should return 400 when required fields are missing', async () => {
      const jobInput = {
        // Missing required fields: spec, idempotencyToken, scheduledAt
      };

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when spec is empty', async () => {
      const jobInput = {
        spec: {},
        idempotencyToken: 'token-123',
        scheduledAt: new Date(Date.now() + 3600000).toISOString() // 1 hour from now
      };

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when idempotencyToken is empty', async () => {
      const jobInput = {
        spec: { type: 'post', postId: '123' },
        idempotencyToken: '',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when scheduledAt is not a valid date', async () => {
      const jobInput = {
        spec: { type: 'post', postId: '123' },
        idempotencyToken: 'token-123',
        scheduledAt: 'invalid-date'
      };

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('PATCH /scheduler/:id - Validation Error Cases', () => {
    it('should return 400 when status is invalid', async () => {
      const jobUpdate = {
        status: 'invalid-status'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/scheduler/123',
        payload: jobUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when idempotencyToken is empty', async () => {
      const jobUpdate = {
        idempotencyToken: ''
      };

      const response = await app.inject({
        method: 'PATCH',
        url: '/scheduler/123',
        payload: jobUpdate,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Scheduled Job Status Transition Error Cases', () => {
    it('should return 400 when trying to execute a cancelled job', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'post', postId: '456' },
        idempotencyToken: 'token-123',
        status: JobStatus.CANCELLED,
        scheduledAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.getJob.mockResolvedValue(mockJob);
      mockScheduledJobService.executeJob.mockRejectedValue(new Error('Cannot transition scheduled job from cancelled to running'));

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/execute',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to cancel a completed job', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'post', postId: '456' },
        idempotencyToken: 'token-123',
        status: JobStatus.COMPLETED,
        scheduledAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.getJob.mockResolvedValue(mockJob);
      mockScheduledJobService.cancelJob.mockRejectedValue(new Error('Cannot transition scheduled job from completed to cancelled'));

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 400 when trying to execute a failed job', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'post', postId: '456' },
        idempotencyToken: 'token-123',
        status: JobStatus.FAILED,
        scheduledAt: new Date(Date.now() + 3600000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.getJob.mockResolvedValue(mockJob);
      mockScheduledJobService.executeJob.mockRejectedValue(new Error('Cannot transition scheduled job from failed to running'));

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/execute',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('Authentication Error Cases', () => {
    it('should return 401 when no authorization header is provided', async () => {
      const jobInput = {
        spec: { type: 'post', postId: '123' },
        idempotencyToken: 'token-123',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput
        // No authorization header
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return 401 when invalid token is provided', async () => {
      const jobInput = {
        spec: { type: 'post', postId: '123' },
        idempotencyToken: 'token-123',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: 'Bearer invalid-token'
        }
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('Scheduled Job Not Found Error Cases', () => {
    it('should return 404 when trying to execute non-existent job', async () => {
      mockScheduledJobService.getJob.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/execute',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 404 when trying to cancel non-existent job', async () => {
      mockScheduledJobService.getJob.mockResolvedValue(null);

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/cancel',
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('Idempotency Error Cases', () => {
    it('should return 409 when creating a job with duplicate idempotency token', async () => {
      const jobInput = {
        spec: { type: 'post', postId: '123' },
        idempotencyToken: 'token-123',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      };

      mockScheduledJobService.createJob.mockRejectedValue(new Error('Scheduled job with idempotency token token-123 already exists'));

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(409);
    });
  });
});