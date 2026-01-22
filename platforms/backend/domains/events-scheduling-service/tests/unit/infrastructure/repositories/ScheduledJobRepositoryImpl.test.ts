import { Pool, QueryResult } from 'pg';
import { ScheduledJobRepositoryImpl } from '../../../../src/infrastructure/repositories/ScheduledJobRepositoryImpl';
import { ScheduledJob, JobStatus } from '../../../../src/domain/models/ScheduledJob';

// Mock the pg module
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('ScheduledJobRepositoryImpl', () => {
  let scheduledJobRepository: ScheduledJobRepositoryImpl;
  let mockDb: any;

  beforeEach(() => {
    mockDb = new Pool();
    scheduledJobRepository = new ScheduledJobRepositoryImpl(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findById', () => {
    it('should return a scheduled job when found', async () => {
      const mockJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotency_token: 'token-789',
        status: 'pending',
        result: null,
        scheduled_at: new Date(),
        executed_at: null,
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockJob],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.findById('123');

      expect(result).toEqual({
        id: '123',
        spec: mockJob.spec,
        idempotencyToken: 'token-789',
        status: 'pending',
        result: null,
        scheduledAt: mockJob.scheduled_at,
        executedAt: null,
        createdAt: mockJob.created_at,
        updatedAt: mockJob.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, spec, idempotency_token'),
        ['123']
      );
    });

    it('should return null when scheduled job not found', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.findById('123');

      expect(result).toBeNull();
    });
  });

  describe('findByIdempotencyToken', () => {
    it('should return a scheduled job when found by idempotency token', async () => {
      const mockJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotency_token: 'token-789',
        status: 'pending',
        result: null,
        scheduled_at: new Date(),
        executed_at: null,
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockJob],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.findByIdempotencyToken('token-789');

      expect(result).toEqual({
        id: '123',
        spec: mockJob.spec,
        idempotencyToken: 'token-789',
        status: 'pending',
        result: null,
        scheduledAt: mockJob.scheduled_at,
        executedAt: null,
        createdAt: mockJob.created_at,
        updatedAt: mockJob.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, spec, idempotency_token'),
        ['token-789']
      );
    });

    it('should return null when scheduled job not found by idempotency token', async () => {
      const mockResult: QueryResult = {
        rows: [],
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.findByIdempotencyToken('token-789');

      expect(result).toBeNull();
    });
  });

  describe('findByScheduledTimeBefore', () => {
    it('should return scheduled jobs with scheduled time before given time', async () => {
      const mockJobs = [
        {
          id: '123',
          spec: { type: 'reminder', eventId: '456' },
          idempotency_token: 'token-789',
          status: 'pending',
          result: null,
          scheduled_at: new Date('2023-01-01T10:00:00Z'),
          executed_at: null,
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: '456',
          spec: { type: 'ticket', eventId: '789' },
          idempotency_token: 'token-999',
          status: 'pending',
          result: null,
          scheduled_at: new Date('2023-01-01T09:00:00Z'),
          executed_at: null,
          created_at: new Date(),
          updated_at: new Date()
        }
      ];

      const mockResult: QueryResult = {
        rows: mockJobs,
        rowCount: 2,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);
      const beforeTime = new Date('2023-01-01T11:00:00Z');

      const result = await scheduledJobRepository.findByScheduledTimeBefore(beforeTime);

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: '123',
        spec: mockJobs[0].spec,
        idempotencyToken: 'token-789',
        status: 'pending',
        result: null,
        scheduledAt: mockJobs[0].scheduled_at,
        executedAt: null,
        createdAt: mockJobs[0].created_at,
        updatedAt: mockJobs[0].updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('SELECT id, spec, idempotency_token'),
        [beforeTime]
      );
    });
  });

  describe('create', () => {
    it('should create and return a scheduled job', async () => {
      const jobInput = {
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date()
      };

      const mockJob = {
        id: '123',
        spec: jobInput.spec,
        idempotency_token: 'token-789',
        status: 'pending',
        result: null,
        scheduled_at: jobInput.scheduledAt,
        executed_at: null,
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockJob],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.create(jobInput);

      expect(result).toEqual({
        id: '123',
        spec: jobInput.spec,
        idempotencyToken: 'token-789',
        status: 'pending',
        result: null,
        scheduledAt: jobInput.scheduledAt,
        executedAt: null,
        createdAt: mockJob.created_at,
        updatedAt: mockJob.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO scheduled_jobs'),
        [
          JSON.stringify(jobInput.spec),
          'token-789',
          'pending',
          null,
          jobInput.scheduledAt,
          null
        ]
      );
    });
  });

  describe('update', () => {
    it('should update and return a scheduled job', async () => {
      const jobUpdate = {
        status: JobStatus.COMPLETED,
        executedAt: new Date()
      };

      const mockJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotency_token: 'token-789',
        status: 'completed',
        scheduled_at: new Date(),
        executed_at: jobUpdate.executedAt,
        created_at: new Date(),
        updated_at: new Date()
      };

      const mockResult: QueryResult = {
        rows: [mockJob],
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.update('123', jobUpdate);

      expect(result).toEqual({
        id: '123',
        spec: mockJob.spec,
        idempotencyToken: 'token-789',
        status: 'completed',
        scheduledAt: mockJob.scheduled_at,
        executedAt: jobUpdate.executedAt,
        createdAt: mockJob.created_at,
        updatedAt: mockJob.updated_at
      });
      expect(mockDb.query).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE scheduled_jobs'),
        ['completed', jobUpdate.executedAt, '123']
      );
    });

    it('should throw an error when no fields to update', async () => {
      await expect(scheduledJobRepository.update('123', {}))
        .rejects
        .toThrow('No fields to update');
    });
  });

  describe('delete', () => {
    it('should delete a scheduled job and return true', async () => {
      const mockResult: QueryResult = {
        rowCount: 1,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.delete('123');

      expect(result).toBe(true);
      expect(mockDb.query).toHaveBeenCalledWith(
        'DELETE FROM scheduled_jobs WHERE id = $1',
        ['123']
      );
    });

    it('should return false when scheduled job not found', async () => {
      const mockResult: QueryResult = {
        rowCount: 0,
      } as any;

      mockDb.query.mockResolvedValue(mockResult);

      const result = await scheduledJobRepository.delete('123');

      expect(result).toBe(false);
    });
  });
});