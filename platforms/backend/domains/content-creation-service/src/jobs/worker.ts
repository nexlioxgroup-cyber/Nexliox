/**
 * Content Creation Service - Job Worker
 * 
 * Main worker process that handles all background jobs
 * for the content creation service.
 */

import { Worker, Job } from 'bullmq';
import Redis from 'ioredis';
import { 
  CONTENT_QUEUE, 
  JobType,
  AIModerationJobData,
  MediaTranscodeJobData,
  CDNCacheInvalidationJobData,
  ThumbnailGenerationJobData,
  ContentArchivalJobData,
  JobResult,
} from './index';
import { processAIModerationJob } from './processors/aiModerationProcessor';
import { processMediaTranscodeJob } from './processors/mediaTranscodeProcessor';
import { processCDNCacheInvalidationJob } from './processors/cdnCacheInvalidationProcessor';
import { processThumbnailGenerationJob } from './processors/thumbnailGenerationProcessor';
import { processContentArchivalJob } from './processors/contentArchivalProcessor';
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
export const contentWorker = new Worker<unknown, JobResult>(
  CONTENT_QUEUE,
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
        case JobType.AI_MODERATION:
          result = await processAIModerationJob(job as Job<AIModerationJobData>);
          break;

        case JobType.MEDIA_TRANSCODE:
          result = await processMediaTranscodeJob(job as Job<MediaTranscodeJobData>);
          break;

        case JobType.CDN_CACHE_INVALIDATION:
          result = await processCDNCacheInvalidationJob(job as Job<CDNCacheInvalidationJobData>);
          break;

        case JobType.THUMBNAIL_GENERATION:
          result = await processThumbnailGenerationJob(job as Job<ThumbnailGenerationJobData>);
          break;

        case JobType.CONTENT_ARCHIVAL:
          result = await processContentArchivalJob(job as Job<ContentArchivalJobData>);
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
      max: 100,
      duration: 60000, // 100 jobs per minute max
    },
    settings: {
      stalledInterval: 30000,
      maxStalledCount: 1,
    },
  }
);

// Event handlers
contentWorker.on('completed', (job: Job, result: JobResult) => {
  logger.info(`Job ${job.id} completed`, {
    jobType: job.name,
    duration: result.duration,
    data: result.data,
  });
});

contentWorker.on('failed', (job: Job | undefined, error: Error) => {
  if (job) {
    logger.error(`Job ${job.id} failed permanently`, {
      jobType: job.name,
      attempts: job.attemptsMade,
      error: error.message,
    });

    // Send alert for permanent failures
    sendFailureAlert(job, error);
  }
});

contentWorker.on('progress', (job: Job, progress: number | object) => {
  logger.debug(`Job ${job.id} progress: ${JSON.stringify(progress)}`);
});

contentWorker.on('stalled', (jobId: string) => {
  logger.warn(`Job ${jobId} stalled - will be retried`);
});

contentWorker.on('error', (error: Error) => {
  logger.error('Worker error', { error: error.message });
});

// Failure alerting
async function sendFailureAlert(job: Job, error: Error): Promise<void> {
  // In production, send to alerting system (PagerDuty, Slack, etc.)
  logger.warn('ALERT: Job failed permanently', {
    jobId: job.id,
    jobType: job.name,
    error: error.message,
    data: job.data,
  });
}

// Graceful shutdown
export async function shutdownWorker(): Promise<void> {
  logger.info('Shutting down content worker...');
  
  // Close worker gracefully
  await contentWorker.close();
  await connection.quit();
  
  logger.info('Content worker shut down successfully');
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

export default contentWorker;
