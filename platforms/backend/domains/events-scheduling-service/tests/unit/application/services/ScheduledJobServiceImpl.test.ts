import { ScheduledJobServiceImpl } from '../../../../src/application/services/ScheduledJobServiceImpl';
import { ScheduledJob, JobStatus } from '../../../../src/domain/models/ScheduledJob';
import { ScheduledJobRepository } from '../../../../src/domain/repositories/ScheduledJobRepository';

describe('ScheduledJobServiceImpl', () => {
  let scheduledJobService: ScheduledJobServiceImpl;
  let mockScheduledJobRepository: jest.Mocked<ScheduledJobRepository>;

  beforeEach(() => {
    // Create a mock repository
    mockScheduledJobRepository = {
      findById: jest.fn(),
      findByIdempotencyToken: jest.fn(),
      findByStatus: jest.fn(),
      findByScheduledTimeBefore: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };

    scheduledJobService = new ScheduledJobServiceImpl(mockScheduledJobRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getJob', () => {
    it('should return a scheduled job when found', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobRepository.findById.mockResolvedValue(mockJob);

      const result = await scheduledJobService.getJob('123');

      expect(result).toEqual(mockJob);
      expect(mockScheduledJobRepository.findById).toHaveBeenCalledWith('123');
    });

    it('should return null when scheduled job not found', async () => {
      mockScheduledJobRepository.findById.mockResolvedValue(null);

      const result = await scheduledJobService.getJob('123');

      expect(result).toBeNull();
      expect(mockScheduledJobRepository.findById).toHaveBeenCalledWith('123');
    });
  });

  describe('getJobByIdempotencyToken', () => {
    it('should return a scheduled job when found by idempotency token', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobRepository.findByIdempotencyToken.mockResolvedValue(mockJob);

      const result = await scheduledJobService.getJobByIdempotencyToken('token-789');

      expect(result).toEqual(mockJob);
      expect(mockScheduledJobRepository.findByIdempotencyToken).toHaveBeenCalledWith('token-789');
    });

    it('should return null when scheduled job not found by idempotency token', async () => {
      mockScheduledJobRepository.findByIdempotencyToken.mockResolvedValue(null);

      const result = await scheduledJobService.getJobByIdempotencyToken('token-789');

      expect(result).toBeNull();
      expect(mockScheduledJobRepository.findByIdempotencyToken).toHaveBeenCalledWith('token-789');
    });
  });

  describe('getJobsScheduledBefore', () => {
    it('should return scheduled jobs with scheduled time before given time', async () => {
      const mockJobs: ScheduledJob[] = [
        {
          id: '123',
          spec: { type: 'reminder', eventId: '456' },
          idempotencyToken: 'token-789',
          status: JobStatus.PENDING,
          scheduledAt: new Date('2023-01-01T10:00:00Z'),
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          spec: { type: 'ticket', eventId: '789' },
          idempotencyToken: 'token-999',
          status: JobStatus.PENDING,
          scheduledAt: new Date('2023-01-01T09:00:00Z'),
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockScheduledJobRepository.findByScheduledTimeBefore.mockResolvedValue(mockJobs);
      const beforeTime = new Date('2023-01-01T11:00:00Z');

      const result = await scheduledJobService.getJobsScheduledBefore(beforeTime);

      expect(result).toEqual(mockJobs);
      expect(mockScheduledJobRepository.findByScheduledTimeBefore).toHaveBeenCalledWith(beforeTime);
    });
  });

  describe('createJob', () => {
    it('should create and return a scheduled job', async () => {
      const jobInput = {
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.PENDING,
        scheduledAt: new Date()
      };

      const mockJob: ScheduledJob = {
        id: '123',
        ...jobInput,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobRepository.create.mockResolvedValue(mockJob);

      const result = await scheduledJobService.createJob(jobInput);

      expect(result).toEqual(mockJob);
      expect(mockScheduledJobRepository.create).toHaveBeenCalledWith(jobInput);
    });
  });

  describe('updateJob', () => {
    it('should update and return a scheduled job', async () => {
      const jobUpdate = {
        status: JobStatus.COMPLETED,
        executedAt: new Date()
      };

      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.COMPLETED,
        scheduledAt: new Date(),
        executedAt: jobUpdate.executedAt,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobRepository.update.mockResolvedValue(mockJob);

      const result = await scheduledJobService.updateJob('123', jobUpdate);

      expect(result).toEqual(mockJob);
      expect(mockScheduledJobRepository.update).toHaveBeenCalledWith('123', jobUpdate);
    });
  });

  describe('deleteJob', () => {
    it('should delete a scheduled job and return true', async () => {
      mockScheduledJobRepository.delete.mockResolvedValue(true);

      const result = await scheduledJobService.deleteJob('123');

      expect(result).toBe(true);
      expect(mockScheduledJobRepository.delete).toHaveBeenCalledWith('123');
    });

    it('should return false when scheduled job not found', async () => {
      mockScheduledJobRepository.delete.mockResolvedValue(false);

      const result = await scheduledJobService.deleteJob('123');

      expect(result).toBe(false);
      expect(mockScheduledJobRepository.delete).toHaveBeenCalledWith('123');
    });
  });

  describe('executeJob', () => {
    it('should execute a job and return it', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.COMPLETED,
        scheduledAt: new Date(),
        executedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobRepository.update.mockResolvedValue(mockJob);

      const result = await scheduledJobService.executeJob('123');

      expect(result).toEqual(mockJob);
      expect(mockScheduledJobRepository.update).toHaveBeenCalledWith('123', { 
        status: JobStatus.COMPLETED,
        executedAt: expect.any(Date)
      });
    });
  });

  describe('cancelJob', () => {
    it('should cancel a job and return it', async () => {
      const mockJob: ScheduledJob = {
        id: '123',
        spec: { type: 'reminder', eventId: '456' },
        idempotencyToken: 'token-789',
        status: JobStatus.CANCELLED,
        scheduledAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockScheduledJobRepository.update.mockResolvedValue(mockJob);

      const result = await scheduledJobService.cancelJob('123');

      expect(result).toEqual(mockJob);
      expect(mockScheduledJobRepository.update).toHaveBeenCalledWith('123', { status: JobStatus.CANCELLED });
    });
  });
});