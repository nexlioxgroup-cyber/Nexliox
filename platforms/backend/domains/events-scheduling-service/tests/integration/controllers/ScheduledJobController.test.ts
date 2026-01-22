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

describe('ScheduledJobController', () => {
  let app: any;
  let mockScheduledJobService: jest.Mocked<ScheduledJobService>;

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

  describe('POST /scheduler/schedule', () => {
    it('should create a scheduled job and return 201', async () => {
      const jobInput = {
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        scheduledAt: new Date(Date.now() + 3600000).toISOString() // 1 hour from now
      };

      const mockJob: ScheduledJob = {
        id: '123',
        spec: jobInput.spec,
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(jobInput.scheduledAt),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.createJob.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(201);
      expect(JSON.parse(response.body)).toEqual({
        ...mockJob,
        scheduledAt: mockJob.scheduledAt.toISOString(),
        createdAt: mockJob.createdAt.toISOString(),
        updatedAt: mockJob.updatedAt.toISOString(),
        executedAt: undefined
      });
      expect(mockScheduledJobService.createJob).toHaveBeenCalledWith({
        spec: jobInput.spec,
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(jobInput.scheduledAt)
      });
    });

    it('should return 500 when service throws an error', async () => {
      const jobInput = {
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        scheduledAt: new Date(Date.now() + 3600000).toISOString()
      };

      mockScheduledJobService.createJob.mockRejectedValue(new Error('Database error'));

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/schedule',
        payload: jobInput,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(500);
      expect(JSON.parse(response.body)).toEqual({ 
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal Server Error'
        }
      });
    });
  });

  describe('GET /scheduler/:id', () => {
    it('should return a scheduled job when found', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        executedAt: undefined,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.getJob.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/scheduler/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockJob,
        scheduledAt: mockJob.scheduledAt.toISOString(),
        createdAt: mockJob.createdAt.toISOString(),
        updatedAt: mockJob.updatedAt.toISOString(),
        executedAt: undefined
      });
      expect(mockScheduledJobService.getJob).toHaveBeenCalledWith('123');
    });

    it('should return 404 when scheduled job not found', async () => {
      mockScheduledJobService.getJob.mockResolvedValue(null);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/scheduler/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: 'Scheduled job not found' });
    });
  });

  describe('GET /scheduler/token/:token', () => {
    it('should return a scheduled job when found by idempotency token', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        executedAt: undefined,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.getJobByIdempotencyToken.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/scheduler/token/token-789',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockJob,
        scheduledAt: mockJob.scheduledAt.toISOString(),
        createdAt: mockJob.createdAt.toISOString(),
        updatedAt: mockJob.updatedAt.toISOString(),
        executedAt: undefined
      });
      expect(mockScheduledJobService.getJobByIdempotencyToken).toHaveBeenCalledWith('token-789');
    });

    it('should return 404 when scheduled job not found by idempotency token', async () => {
      mockScheduledJobService.getJobByIdempotencyToken.mockResolvedValue(null);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/scheduler/token/token-789',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: 'Scheduled job not found' });
    });
  });

  describe('PATCH /scheduler/:id', () => {
    it('should update a scheduled job and return it', async () => {
      const jobUpdate = {
        status: JobStatus.COMPLETED,
        executedAt: new Date().toISOString()
      };

      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.COMPLETED,
        scheduledAt: new Date(),
        executedAt: new Date(jobUpdate.executedAt),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.updateJob.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'PATCH',
        url: '/scheduler/123',
        payload: jobUpdate,
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockJob,
        scheduledAt: mockJob.scheduledAt.toISOString(),
        executedAt: mockJob.executedAt ? mockJob.executedAt.toISOString() : undefined,
        createdAt: mockJob.createdAt.toISOString(),
        updatedAt: mockJob.updatedAt.toISOString()
      });
      expect(mockScheduledJobService.updateJob).toHaveBeenCalledWith('123', {
        ...jobUpdate,
        scheduledAt: undefined,
        executedAt: new Date(jobUpdate.executedAt)
      });
    });
  });

  describe('DELETE /scheduler/:id', () => {
    it('should delete a scheduled job and return success message', async () => {
      mockScheduledJobService.deleteJob.mockResolvedValue(true);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'DELETE',
        url: '/scheduler/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({ message: 'Scheduled job deleted successfully' });
      expect(mockScheduledJobService.deleteJob).toHaveBeenCalledWith('123');
    });

    it('should return 404 when scheduled job not found', async () => {
      mockScheduledJobService.deleteJob.mockResolvedValue(false);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'DELETE',
        url: '/scheduler/123',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: 'Scheduled job not found' });
    });
  });

  describe('POST /scheduler/:id/execute', () => {
    it('should execute a scheduled job and return it', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.RUNNING,
        scheduledAt: new Date(),
        executedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.executeJob.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/execute',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockJob,
        scheduledAt: mockJob.scheduledAt.toISOString(),
        executedAt: mockJob.executedAt ? mockJob.executedAt.toISOString() : undefined,
        createdAt: mockJob.createdAt.toISOString(),
        updatedAt: mockJob.updatedAt.toISOString()
      });
      expect(mockScheduledJobService.executeJob).toHaveBeenCalledWith('123');
    });
  });

  describe('POST /scheduler/:id/cancel', () => {
    it('should cancel a scheduled job and return it', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.CANCELLED,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.cancelJob.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'POST',
        url: '/scheduler/123/cancel',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({
        ...mockJob,
        scheduledAt: mockJob.scheduledAt.toISOString(),
        createdAt: mockJob.createdAt.toISOString(),
        updatedAt: mockJob.updatedAt.toISOString(),
        executedAt: undefined
      });
      expect(mockScheduledJobService.cancelJob).toHaveBeenCalledWith('123');
    });
  });

  describe('GET /scheduler/:id/status', () => {
    it('should return the status of a scheduled job', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        executedAt: undefined,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobService.getJob.mockResolvedValue(mockJob);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/scheduler/123/status',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(200);
      expect(JSON.parse(response.body)).toEqual({ status: JobStatus.PENDING });
      expect(mockScheduledJobService.getJob).toHaveBeenCalledWith('123');
    });

    it('should return 404 when scheduled job not found', async () => {
      mockScheduledJobService.getJob.mockResolvedValue(null);

      // Generate a valid JWT token using the app's JWT plugin
      const token = app.jwt.sign({
        sub: 'test-user-123',
        roles: ['user']
      });

      const response = await app.inject({
        method: 'GET',
        url: '/scheduler/123/status',
        headers: {
          authorization: `Bearer ${token}`
        }
      });

      expect(response.statusCode).toBe(404);
      expect(JSON.parse(response.body)).toEqual({ error: 'Scheduled job not found' });
    });
  });
});