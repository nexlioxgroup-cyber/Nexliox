import { ScheduledJobExecutor } from '../../../src/background-jobs/ScheduledJobExecutor';
import { ScheduledJobService } from '../../../src/application/services/ScheduledJobService';
import { ScheduledJob, JobStatus } from '../../../src/domain/models/ScheduledJob';

describe('ScheduledJobExecutor', () => {
  let scheduledJobExecutor: ScheduledJobExecutor;
  let mockScheduledJobService: jest.Mocked<ScheduledJobService>;

  beforeEach(() => {
    // Create a mock service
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
    };

    scheduledJobExecutor = new ScheduledJobExecutor(mockScheduledJobService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('run', () => {
    it('should execute pending jobs successfully', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const mockJobs: ScheduledJob[] = [
        {
          id: '123',
          spec: { type: 'reminder', eventId: '456' },
          idempotencyToken: 'token-789',
          status: JobStatus.PENDING,
          result: undefined,
          scheduledAt: new Date(),
          executedAt: undefined,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: '456',
          spec: { type: 'ticket', eventId: '789' },
          idempotencyToken: 'token-999',
          status: JobStatus.PENDING,
          result: undefined,
          scheduledAt: new Date(),
          executedAt: undefined,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      mockScheduledJobService.getJobsScheduledBefore.mockResolvedValue(mockJobs);
      mockScheduledJobService.executeJob.mockResolvedValue({
        ...mockJobs[0],
        status: JobStatus.COMPLETED,
        executedAt: new Date()
      });

      await scheduledJobExecutor.run();

      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running scheduled job executor...', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Found pending jobs', { count: 2 });
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Executing scheduled job 123', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Scheduled job 123 executed successfully', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Executing scheduled job 456', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Scheduled job 456 executed successfully', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Scheduled job executor completed successfully', { 
        totalJobs: 2, 
        executedJobs: 2, 
        failedJobs: 0 
      });

      expect(consoleErrorSpy).not.toHaveBeenCalled();

      expect(mockScheduledJobService.getJobsScheduledBefore).toHaveBeenCalledWith(expect.any(Date));
      expect(mockScheduledJobService.executeJob).toHaveBeenCalledWith('123');
      expect(mockScheduledJobService.executeJob).toHaveBeenCalledWith('456');

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors when executing a job', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      const mockJobs: ScheduledJob[] = [
        {
          id: '123',
          spec: { type: 'reminder', eventId: '456' },
          idempotencyToken: 'token-789',
          status: JobStatus.PENDING,
          result: undefined,
          scheduledAt: new Date(),
          executedAt: undefined,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];

      const error = new Error('Execution failed');
      mockScheduledJobService.getJobsScheduledBefore.mockResolvedValue(mockJobs);
      mockScheduledJobService.executeJob.mockRejectedValue(error);

      await scheduledJobExecutor.run();

      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running scheduled job executor...', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Found pending jobs', { count: 1 });
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Executing scheduled job 123', '');
      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Scheduled job executor completed successfully', { 
        totalJobs: 1, 
        executedJobs: 0, 
        failedJobs: 1 
      });

      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error executing scheduled job 123:', error);

      expect(mockScheduledJobService.getJobsScheduledBefore).toHaveBeenCalledWith(expect.any(Date));
      expect(mockScheduledJobService.executeJob).toHaveBeenCalledWith('123');
      expect(mockScheduledJobService.updateJob).toHaveBeenCalledWith('123', {
        status: JobStatus.FAILED,
        result: { error: 'Execution failed' }
      });

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors in the executor itself', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('Executor failed');

      mockScheduledJobService.getJobsScheduledBefore.mockRejectedValue(error);

      await expect(scheduledJobExecutor.run()).rejects.toThrow('Executor failed');

      expect(consoleLogSpy).toHaveBeenCalledWith('[INFO] Running scheduled job executor...', '');
      expect(consoleErrorSpy).toHaveBeenCalledWith('[ERROR] Error in scheduled job executor:', error);

      consoleLogSpy.mockRestore();
      consoleErrorSpy.mockRestore();
    });
  });
});