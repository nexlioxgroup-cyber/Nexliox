import { ScheduledJobService } from '../application/services/ScheduledJobService';
import { JobStatus } from '../domain/models/ScheduledJob';
import logger from '../infrastructure/observability/logger';
import { backgroundJobDuration, backgroundJobErrors } from '../infrastructure/observability/metrics';

export class ScheduledJobExecutor {
  constructor(private scheduledJobService: ScheduledJobService) {}

  async run(): Promise<void> {
    const start = Date.now();
    let jobCount = 0;
    let errorCount = 0;
    
    try {
      logger.info('Running scheduled job executor...');
      
      // Find jobs that are due to be executed
      const now = new Date();
      const pendingJobs = await this.scheduledJobService.getJobsScheduledBefore(now);
      logger.info('Found pending jobs', { count: pendingJobs.length });
      
      // Execute each job
      for (const job of pendingJobs) {
        try {
          logger.info(`Executing scheduled job ${job.id}`);
          
          // Execute the job
          await this.scheduledJobService.executeJob(job.id);
          
          logger.info(`Scheduled job ${job.id} executed successfully`);
          jobCount++;
        } catch (error) {
          logger.error(`Error executing scheduled job ${job.id}:`, error);
          errorCount++;
          backgroundJobErrors.labels('scheduled_job_executor').inc();
          
          // Update job status to failed
          await this.scheduledJobService.updateJob(job.id, {
            status: JobStatus.FAILED,
            result: { error: error instanceof Error ? error.message : 'Unknown error' }
          });
        }
      }
      
      logger.info('Scheduled job executor completed successfully', { 
        totalJobs: pendingJobs.length, 
        executedJobs: jobCount, 
        failedJobs: errorCount 
      });
    } catch (error) {
      logger.error('Error in scheduled job executor:', error);
      backgroundJobErrors.labels('scheduled_job_executor').inc();
      throw error;
    } finally {
      const duration = (Date.now() - start) / 1000;
      backgroundJobDuration.labels('scheduled_job_executor').observe(duration);
      logger.info('Scheduled job executor finished', { 
        duration: `${duration}s`, 
        jobCount, 
        errorCount 
      });
    }
  }
}