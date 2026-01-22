import { JobScheduler } from '../../../src/background-jobs/JobScheduler';
import { ReminderDispatchJob } from '../../../src/background-jobs/ReminderDispatchJob';
import { TicketIssuanceJob } from '../../../src/background-jobs/TicketIssuanceJob';
import { ScheduledJobExecutor } from '../../../src/background-jobs/ScheduledJobExecutor';
import { ExpiredRSVPCleanupJob } from '../../../src/background-jobs/ExpiredRSVPCleanupJob';

describe('JobScheduler', () => {
  let jobScheduler: JobScheduler;
  let mockReminderDispatchJob: jest.Mocked<ReminderDispatchJob>;
  let mockTicketIssuanceJob: jest.Mocked<TicketIssuanceJob>;
  let mockScheduledJobExecutor: jest.Mocked<ScheduledJobExecutor>;
  let mockExpiredRSVPCleanupJob: jest.Mocked<ExpiredRSVPCleanupJob>;

  beforeEach(() => {
    // Create mock jobs
    mockReminderDispatchJob = { run: jest.fn() } as any;
    mockTicketIssuanceJob = { run: jest.fn() } as any;
    mockScheduledJobExecutor = { run: jest.fn() } as any;
    mockExpiredRSVPCleanupJob = { run: jest.fn() } as any;

    jobScheduler = new JobScheduler(
      mockReminderDispatchJob,
      mockTicketIssuanceJob,
      mockScheduledJobExecutor,
      mockExpiredRSVPCleanupJob
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
    // Stop the scheduler to clear intervals
    jobScheduler.stop();
  });

  describe('start', () => {
    it('should start the job scheduler and log messages', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      jobScheduler.start();

      expect(consoleLogSpy).toHaveBeenCalledWith('Starting background job scheduler...');
      expect(consoleLogSpy).toHaveBeenCalledWith('Background job scheduler started');

      consoleLogSpy.mockRestore();
    });

    it('should schedule all jobs with correct intervals', () => {
      jest.useFakeTimers();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      jobScheduler.start();

      // Advance time by 1 minute to trigger scheduledJobExecutor
      jest.advanceTimersByTime(60 * 1000);
      expect(mockScheduledJobExecutor.run).toHaveBeenCalledTimes(1);

      // Advance time by 5 minutes to trigger ticketIssuanceJob
      jest.advanceTimersByTime(4 * 60 * 1000);
      expect(mockTicketIssuanceJob.run).toHaveBeenCalledTimes(1);

      // Advance time by 15 minutes to trigger reminderDispatchJob
      jest.advanceTimersByTime(10 * 60 * 1000);
      expect(mockReminderDispatchJob.run).toHaveBeenCalledTimes(1);

      // Advance time by 60 minutes to trigger expiredRSVPCleanupJob
      jest.advanceTimersByTime(45 * 60 * 1000);
      expect(mockExpiredRSVPCleanupJob.run).toHaveBeenCalledTimes(1);

      jest.useRealTimers();
      consoleErrorSpy.mockRestore();
    });

    it('should handle errors in jobs gracefully', async () => {
      jest.useFakeTimers();
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('Job failed');

      mockScheduledJobExecutor.run.mockRejectedValue(error);
      jobScheduler.start();

      // Advance time by 1 minute to trigger scheduledJobExecutor
      jest.advanceTimersByTime(60 * 1000);
      // Wait for the promise to resolve
      await Promise.resolve();

      expect(consoleErrorSpy).toHaveBeenCalledWith('Error in scheduled job executor:', error);
      // Scheduler should continue running despite the error
      expect(consoleErrorSpy).not.toHaveBeenCalledWith('Background job scheduler stopped');

      jest.useRealTimers();
      consoleErrorSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the job scheduler and clear intervals', () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      jobScheduler.start();
      jobScheduler.stop();

      expect(consoleLogSpy).toHaveBeenCalledWith('Stopping background job scheduler...');
      expect(consoleLogSpy).toHaveBeenCalledWith('Background job scheduler stopped');

      consoleLogSpy.mockRestore();
    });

    it('should clear all intervals', () => {
      jest.useFakeTimers();
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');

      jobScheduler.start();
      jobScheduler.stop();

      // We expect clearInterval to be called for each interval (4 in total)
      expect(clearIntervalSpy).toHaveBeenCalledTimes(4);

      jest.useRealTimers();
      clearIntervalSpy.mockRestore();
    });
  });
});