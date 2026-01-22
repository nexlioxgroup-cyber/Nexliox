/**
 * Knowledge QA Service - Background Job Worker
 * 
 * Processes all Knowledge QA Service background jobs:
 * - Answer quality scoring
 * - Expert matching
 * - Knowledge graph updates
 * - Auto tagging
 * - Stale answer flagging
 */

import { Worker, Job, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { QUEUE_NAME, JobType, KnowledgeQAJobData, JobResult } from './index';
import { processAnswerQualityScoringJob } from './processors/answerQualityScoringProcessor';
import { processExpertMatchingJob } from './processors/expertMatchingProcessor';
import { processKnowledgeGraphUpdateJob } from './processors/knowledgeGraphUpdateProcessor';
import { processAutoTaggingJob } from './processors/autoTaggingProcessor';
import { processStaleAnswerFlaggingJob } from './processors/staleAnswerFlaggingProcessor';
import { logger } from '../infrastructure/logging';

// Alias for backward compatibility
const KnowledgeQAJobType = JobType;

// Redis connection for worker
const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// Job processor router
async function processJob(job: Job<KnowledgeQAJobData>): Promise<JobResult> {
  const jobType = job.name as KnowledgeQAJobType;

  logger.info('Processing job', {
    jobId: job.id,
    type: jobType,
    attempt: job.attemptsMade + 1,
  });

  switch (jobType) {
    case KnowledgeQAJobType.ANSWER_QUALITY_SCORING:
      return processAnswerQualityScoringJob(job as Job<KnowledgeQAJobData>);

    case KnowledgeQAJobType.EXPERT_MATCHING:
      return processExpertMatchingJob(job as Job<KnowledgeQAJobData>);

    case KnowledgeQAJobType.KNOWLEDGE_GRAPH_UPDATE:
      return processKnowledgeGraphUpdateJob(job as Job<KnowledgeQAJobData>);

    case KnowledgeQAJobType.AUTO_TAGGING:
      return processAutoTaggingJob(job as Job<KnowledgeQAJobData>);

    case KnowledgeQAJobType.STALE_ANSWER_FLAGGING:
      return processStaleAnswerFlaggingJob(job as Job<KnowledgeQAJobData>);

    default:
      throw new Error(`Unknown job type: ${jobType}`);
  }
}

// Create worker
const worker = new Worker<KnowledgeQAJobData, JobResult>(
  QUEUE_NAME,
  processJob,
  {
    connection,
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '5', 10),
    limiter: {
      max: 100,
      duration: 1000, // 100 jobs per second max
    },
    settings: {
      backoffStrategy: (attemptsMade: number) => {
        // Exponential backoff: 1s, 2s, 4s, 8s, 16s
        return Math.min(Math.pow(2, attemptsMade) * 1000, 30000);
      },
    },
  }
);

// Queue events for monitoring
const queueEvents = new QueueEvents(QUEUE_NAME, { connection });

// Event handlers
worker.on('completed', (job: Job<KnowledgeQAJobData>, result: JobResult) => {
  logger.info('Job completed', {
    jobId: job.id,
    type: job.name,
    success: result.success,
    duration: result.duration,
  });
});

worker.on('failed', (job: Job<KnowledgeQAJobData> | undefined, error: Error) => {
  if (job) {
    logger.error('Job failed', {
      jobId: job.id,
      type: job.name,
      attempt: job.attemptsMade,
      error: error.message,
    });
  } else {
    logger.error('Job failed (no job info)', { error: error.message });
  }
});

worker.on('error', (error: Error) => {
  logger.error('Worker error', { error: error.message });
});

worker.on('stalled', (jobId: string) => {
  logger.warn('Job stalled', { jobId });
});

queueEvents.on('waiting', ({ jobId }: { jobId: string }) => {
  logger.debug('Job waiting', { jobId });
});

queueEvents.on('progress', ({ jobId, data }: { jobId: string; data: number }) => {
  logger.debug('Job progress', { jobId, progress: data });
});

queueEvents.on('drained', () => {
  logger.info('Queue drained - no more jobs pending');
});

// Graceful shutdown
async function shutdown(): Promise<void> {
  logger.info('Shutting down worker...');

  await worker.close();
  await queueEvents.close();
  await connection.quit();

  logger.info('Worker shutdown complete');
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Health check endpoint (for k8s)
import { createServer } from 'http';

const healthServer = createServer((req, res) => {
  if (req.url === '/health' || req.url === '/ready') {
    const isHealthy = worker.isRunning();
    res.statusCode = isHealthy ? 200 : 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({
      status: isHealthy ? 'healthy' : 'unhealthy',
      worker: {
        running: worker.isRunning(),
        concurrency: worker.opts.concurrency,
      },
    }));
  } else {
    res.statusCode = 404;
    res.end();
  }
});

const HEALTH_PORT = parseInt(process.env.HEALTH_PORT || '3001', 10);
healthServer.listen(HEALTH_PORT, () => {
  logger.info(`Health check server listening on port ${HEALTH_PORT}`);
});

logger.info('Knowledge QA Service worker started', {
  queue: QUEUE_NAME,
  concurrency: worker.opts.concurrency,
});

export { worker, queueEvents };
