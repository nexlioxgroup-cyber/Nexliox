/**
 * Job Search Service - Background Jobs Module
 * 
 * This module provides background job processing for:
 * - Job Listing Sync (from external job boards)
 * - Resume Parsing (AI-powered extraction)
 * - Match Scoring (candidate-job matching)
 * - Application Follow-up (automated reminders)
 * - Expired Listings Cleanup
 */

import { Queue, Worker, Job, QueueScheduler } from 'bullmq';
import Redis from 'ioredis';
import { logger } from '../infrastructure/logging';

// Redis connection for BullMQ
const connection = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
});

// Job types
export enum JobType {
  JOB_LISTING_SYNC = 'job-listing-sync',
  RESUME_PARSING = 'resume-parsing',
  MATCH_SCORING = 'match-scoring',
  APPLICATION_FOLLOWUP = 'application-followup',
  EXPIRED_LISTINGS_CLEANUP = 'expired-listings-cleanup',
}

// Queue names
export const JOB_SEARCH_QUEUE = 'job-search-jobs';

// Queue configuration
const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  removeOnComplete: {
    count: 1000,
    age: 24 * 60 * 60,
  },
  removeOnFail: {
    count: 5000,
  },
};

// Create main queue
export const jobSearchQueue = new Queue(JOB_SEARCH_QUEUE, {
  connection,
  defaultJobOptions,
});

// Create queue scheduler
export const jobSearchQueueScheduler = new QueueScheduler(JOB_SEARCH_QUEUE, {
  connection,
});

// Job data interfaces
export interface JobListingSyncData {
  source: 'linkedin' | 'indeed' | 'glassdoor' | 'company_api' | 'all';
  companyId?: string;
  searchQuery?: string;
  location?: string;
  fullSync?: boolean;
  lastSyncTimestamp?: Date;
}

export interface ResumeParsingData {
  userId: string;
  resumeUrl: string;
  resumeId: string;
  fileType: 'pdf' | 'docx' | 'doc' | 'txt';
  language?: string;
}

export interface MatchScoringData {
  userId?: string;
  jobListingId?: string;
  batchMode: boolean;
  recalculateAll?: boolean;
}

export interface ApplicationFollowupData {
  applicationId: string;
  userId: string;
  jobListingId: string;
  followupType: 'reminder' | 'status_check' | 'interview_prep' | 'thank_you';
  scheduledFor?: Date;
}

export interface ExpiredListingsCleanupData {
  olderThanDays: number;
  archiveExpired: boolean;
  notifyApplicants: boolean;
}

// Job result types
export interface JobResult {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
  duration: number;
}

// Add job helper functions
export async function addJobListingSyncJob(
  data: JobListingSyncData,
  schedule?: { cron?: string; every?: number }
): Promise<Job> {
  if (schedule?.cron) {
    return jobSearchQueue.add(JobType.JOB_LISTING_SYNC, data, {
      repeat: { cron: schedule.cron },
    });
  }
  if (schedule?.every) {
    return jobSearchQueue.add(JobType.JOB_LISTING_SYNC, data, {
      repeat: { every: schedule.every },
    });
  }
  return jobSearchQueue.add(JobType.JOB_LISTING_SYNC, data);
}

export async function addResumeParsingJob(data: ResumeParsingData): Promise<Job> {
  return jobSearchQueue.add(JobType.RESUME_PARSING, data, {
    priority: 2, // High priority for user-facing actions
    timeout: 5 * 60 * 1000, // 5 minutes
  });
}

export async function addMatchScoringJob(data: MatchScoringData): Promise<Job> {
  return jobSearchQueue.add(JobType.MATCH_SCORING, data, {
    timeout: data.batchMode ? 30 * 60 * 1000 : 2 * 60 * 1000,
  });
}

export async function addApplicationFollowupJob(
  data: ApplicationFollowupData
): Promise<Job> {
  const delay = data.scheduledFor
    ? data.scheduledFor.getTime() - Date.now()
    : 0;

  return jobSearchQueue.add(JobType.APPLICATION_FOLLOWUP, data, {
    delay: Math.max(0, delay),
  });
}

export async function addExpiredListingsCleanupJob(
  data: ExpiredListingsCleanupData
): Promise<Job> {
  return jobSearchQueue.add(JobType.EXPIRED_LISTINGS_CLEANUP, data);
}

// Schedule recurring jobs
export async function scheduleRecurringJobs() {
  // Sync job listings every 4 hours
  await jobSearchQueue.add(
    JobType.JOB_LISTING_SYNC,
    { source: 'all', fullSync: false },
    { repeat: { cron: '0 */4 * * *' }, jobId: 'recurring-sync-all' }
  );

  // Batch match scoring every night at 2 AM
  await jobSearchQueue.add(
    JobType.MATCH_SCORING,
    { batchMode: true },
    { repeat: { cron: '0 2 * * *' }, jobId: 'recurring-match-scoring' }
  );

  // Clean up expired listings every day at 3 AM
  await jobSearchQueue.add(
    JobType.EXPIRED_LISTINGS_CLEANUP,
    { olderThanDays: 30, archiveExpired: true, notifyApplicants: true },
    { repeat: { cron: '0 3 * * *' }, jobId: 'recurring-cleanup' }
  );

  logger.info('Scheduled recurring job search jobs');
}

// Queue utilities
export async function getQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    jobSearchQueue.getWaitingCount(),
    jobSearchQueue.getActiveCount(),
    jobSearchQueue.getCompletedCount(),
    jobSearchQueue.getFailedCount(),
    jobSearchQueue.getDelayedCount(),
  ]);

  return { waiting, active, completed, failed, delayed };
}

// Graceful shutdown
export async function closeQueues() {
  await jobSearchQueue.close();
  await jobSearchQueueScheduler.close();
  await connection.quit();
  logger.info('Job search queues closed');
}
