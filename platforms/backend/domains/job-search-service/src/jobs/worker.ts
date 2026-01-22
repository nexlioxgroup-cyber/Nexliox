/**
 * Job Search Service - Job Worker
 * 
 * Main worker process that handles all background jobs
 * for the job search service.
 */

import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import {
  JOB_SEARCH_QUEUE,
  JobType,
  JobListingSyncData,
  ResumeParsingData,
  MatchScoringData,
  ApplicationFollowupData,
  ExpiredListingsCleanupData,
  JobResult,
} from './index';
import { processJobListingSyncJob } from './processors/jobListingSyncProcessor';
import { processResumeParsingJob } from './processors/resumeParsingProcessor';
import { processMatchScoringJob } from './processors/matchScoringProcessor';
import { processApplicationFollowupJob } from './processors/applicationFollowupProcessor';
import { processExpiredListingsCleanupJob } from './processors/expiredListingsCleanupProcessor';
import { logger } from '../infrastructure/logging';

// Redis connection for worker
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// Worker concurrency settings
const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '5');

// Create main worker
export const jobSearchWorker = new Worker<unknown, JobResult>(
  JOB_SEARCH_QUEUE,
  async (job: Job) => {
    const startTime = Date.now();

    logger.info(`Processing job ${job.id} of type ${job.name}`, {
      attempt: job.attemptsMade + 1,
      data: job.data,
    });

    try {
      let result: JobResult;

      // Route to appropriate processor
      switch (job.name) {
        case JobType.JOB_LISTING_SYNC:
          result = await processJobListingSyncJob(job as Job<JobListingSyncData>);
          break;

        case JobType.RESUME_PARSING:
          result = await processResumeParsingJob(job as Job<ResumeParsingData>);
          break;

        case JobType.MATCH_SCORING:
          result = await processMatchScoringJob(job as Job<MatchScoringData>);
          break;

        case JobType.APPLICATION_FOLLOWUP:
          result = await processApplicationFollowupJob(job as Job<ApplicationFollowupData>);
          break;

        case JobType.EXPIRED_LISTINGS_CLEANUP:
          result = await processExpiredListingsCleanupJob(job as Job<ExpiredListingsCleanupData>);
          break;

        default:
          throw new Error(`Unknown job type: ${job.name}`);
      }

      if (!result.success) {
        throw new Error(result.error || 'Job failed without error message');
      }

      return result;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const duration = Date.now() - startTime;

      logger.error(`Job ${job.id} failed`, {
        error: errorMessage,
        jobType: job.name,
        attempt: job.attemptsMade + 1,
        duration,
      });

      throw error;
    }
  },
  {
    connection,
    concurrency: CONCURRENCY,
    limiter: {
      max: 50,
      duration: 60000,
    },
    settings: {
      stalledInterval: 30000,
      maxStalledCount: 1,
    },
  }
);

// Event handlers
jobSearchWorker.on('completed', (job: Job, result: JobResult) => {
  logger.info(`Job ${job.id} completed`, {
    jobType: job.name,
    duration: result.duration,
  });
});

jobSearchWorker.on('failed', (job: Job | undefined, error: Error) => {
  if (job) {
    logger.error(`Job ${job.id} failed permanently`, {
      jobType: job.name,
      attempts: job.attemptsMade,
      error: error.message,
    });
  }
});

jobSearchWorker.on('progress', (job: Job, progress: number | object) => {
  logger.debug(`Job ${job.id} progress: ${JSON.stringify(progress)}`);
});

jobSearchWorker.on('error', (error: Error) => {
  logger.error('Worker error', { error: error.message });
});

// Graceful shutdown
export async function shutdownWorker(): Promise<void> {
  logger.info('Shutting down job search worker...');
  await jobSearchWorker.close();
  await connection.quit();
  logger.info('Job search worker shut down successfully');
}

// Handle process signals
process.on('SIGTERM', async () => {
  await shutdownWorker();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await shutdownWorker();
  process.exit(0);
});

export default jobSearchWorker;
