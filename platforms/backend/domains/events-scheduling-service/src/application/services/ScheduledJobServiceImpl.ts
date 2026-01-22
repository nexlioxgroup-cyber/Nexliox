import { ScheduledJob, JobStatus } from '../../domain/models/ScheduledJob';
import { ScheduledJobRepository } from '../../domain/repositories/ScheduledJobRepository';
import { ScheduledJobService } from './ScheduledJobService';
import logger from '../../infrastructure/observability/logger';
import { databaseQueryDuration } from '../../infrastructure/observability/metrics';

/**
 * Scheduled Job Service Implementation
 * 
 * This service provides business logic for managing scheduled jobs in the system.
 * It handles job lifecycle management, status transitions, and execution.
 * 
 * Key responsibilities:
 * - Scheduled job creation, retrieval, update, and deletion
 * - Job status management (pending, running, completed, failed, cancelled)
 * - Job execution and result tracking
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class ScheduledJobServiceImpl implements ScheduledJobService {
  /**
   * Constructor
   * @param scheduledJobRepository - The repository for scheduled job data access
   */
  constructor(private scheduledJobRepository: ScheduledJobRepository) {}

  /**
   * Retrieves a scheduled job by its ID
   * 
   * @param id - The unique identifier of the scheduled job
   * @returns The scheduled job if found, null otherwise
   * 
   * @example
   * ```typescript
   * const job = await scheduledJobService.getJob('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getJob(id: string): Promise<ScheduledJob | null> {
    const start = Date.now();
    try {
      logger.info('Fetching scheduled job by ID', { jobId: id });
      const job = await this.scheduledJobRepository.findById(id);
      logger.info('Scheduled job fetched successfully', { jobId: id, found: !!job });
      return job;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Retrieves a scheduled job by its idempotency token
   * 
   * @param token - The idempotency token of the scheduled job
   * @returns The scheduled job if found, null otherwise
   * 
   * @example
   * ```typescript
   * const job = await scheduledJobService.getJobByIdempotencyToken('token-123');
   * ```
   */
  async getJobByIdempotencyToken(token: string): Promise<ScheduledJob | null> {
    const start = Date.now();
    try {
      logger.info('Fetching scheduled job by idempotency token', { token });
      const job = await this.scheduledJobRepository.findByIdempotencyToken(token);
      logger.info('Scheduled job fetched successfully', { token, found: !!job });
      return job;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Retrieves all scheduled jobs with a specific status
   * 
   * @param status - The status to filter scheduled jobs by
   * @returns Array of scheduled jobs with the specified status
   * 
   * @example
   * ```typescript
   * const pendingJobs = await scheduledJobService.getJobsByStatus(JobStatus.PENDING);
   * ```
   */
  async getJobsByStatus(status: JobStatus): Promise<ScheduledJob[]> {
    const start = Date.now();
    try {
      logger.info('Fetching scheduled jobs by status', { status });
      const jobs = await this.scheduledJobRepository.findByStatus(status);
      logger.info('Scheduled jobs fetched successfully', { status, count: jobs.length });
      return jobs;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Retrieves all scheduled jobs that are scheduled before a specific time
   * 
   * @param time - The time to filter scheduled jobs by
   * @returns Array of scheduled jobs scheduled before the specified time
   * 
   * @example
   * ```typescript
   * const jobs = await scheduledJobService.getJobsScheduledBefore(new Date('2025-12-01T10:00:00Z'));
   * ```
   */
  async getJobsScheduledBefore(time: Date): Promise<ScheduledJob[]> {
    const start = Date.now();
    try {
      logger.info('Fetching scheduled jobs before time', { time });
      const jobs = await this.scheduledJobRepository.findByScheduledTimeBefore(time);
      logger.info('Scheduled jobs fetched successfully', { time, count: jobs.length });
      return jobs;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Creates a new scheduled job
   * 
   * @param job - The scheduled job data (without ID and timestamps)
   * @returns The created scheduled job with ID and timestamps
   * 
   * @example
   * ```typescript
   * const newJob = await scheduledJobService.createJob({
   *   spec: { type: 'post', postId: '123' },
   *   idempotencyToken: 'token-123',
   *   status: JobStatus.PENDING,
   *   scheduledAt: new Date('2025-12-01T10:00:00Z')
   * });
   * ```
   */
  async createJob(job: Omit<ScheduledJob, 'id' | 'createdAt' | 'updatedAt'>): Promise<ScheduledJob> {
    const start = Date.now();
    try {
      logger.info('Creating new scheduled job', { idempotencyToken: job.idempotencyToken });
      const createdJob = await this.scheduledJobRepository.create(job);
      logger.info('Scheduled job created successfully', { jobId: createdJob.id, idempotencyToken: job.idempotencyToken });
      return createdJob;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Updates an existing scheduled job
   * 
   * @param id - The unique identifier of the scheduled job to update
   * @param job - The partial scheduled job data to update
   * @returns The updated scheduled job
   * 
   * @example
   * ```typescript
   * const updatedJob = await scheduledJobService.updateJob('123e4567-e89b-12d3-a456-426614174000', {
   *   status: JobStatus.COMPLETED,
   *   result: { success: true }
   * });
   * ```
   */
  async updateJob(id: string, job: Partial<ScheduledJob>): Promise<ScheduledJob> {
    const start = Date.now();
    try {
      logger.info('Updating scheduled job', { jobId: id });
      const updatedJob = await this.scheduledJobRepository.update(id, job);
      logger.info('Scheduled job updated successfully', { jobId: id });
      return updatedJob;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Deletes a scheduled job
   * 
   * @param id - The unique identifier of the scheduled job to delete
   * @returns True if deleted, false if not found
   * 
   * @example
   * ```typescript
   * const result = await scheduledJobService.deleteJob('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async deleteJob(id: string): Promise<boolean> {
    const start = Date.now();
    try {
      logger.info('Deleting scheduled job', { jobId: id });
      const result = await this.scheduledJobRepository.delete(id);
      logger.info('Scheduled job deleted successfully', { jobId: id, result });
      return result;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('delete', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Executes a scheduled job, changing its status to completed
   * 
   * @param id - The unique identifier of the scheduled job to execute
   * @returns The executed scheduled job
   * 
   * @example
   * ```typescript
   * const executedJob = await scheduledJobService.executeJob('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async executeJob(id: string): Promise<ScheduledJob> {
    const start = Date.now();
    try {
      logger.info('Executing scheduled job', { jobId: id });
      // In a real implementation, this would execute the job and update the result
      const executedJob = await this.scheduledJobRepository.update(id, { 
        status: JobStatus.COMPLETED,
        executedAt: new Date()
      });
      logger.info('Scheduled job executed successfully', { jobId: id });
      return executedJob;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'scheduled_jobs').observe(duration);
    }
  }

  /**
   * Cancels a scheduled job, changing its status to cancelled
   * 
   * @param id - The unique identifier of the scheduled job to cancel
   * @returns The cancelled scheduled job
   * 
   * @example
   * ```typescript
   * const cancelledJob = await scheduledJobService.cancelJob('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async cancelJob(id: string): Promise<ScheduledJob> {
    const start = Date.now();
    try {
      logger.info('Cancelling scheduled job', { jobId: id });
      const cancelledJob = await this.scheduledJobRepository.update(id, { status: JobStatus.CANCELLED });
      logger.info('Scheduled job cancelled successfully', { jobId: id });
      return cancelledJob;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'scheduled_jobs').observe(duration);
    }
  }
}