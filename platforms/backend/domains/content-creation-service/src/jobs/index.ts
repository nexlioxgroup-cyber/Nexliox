/**
 * Content Creation Service - Background Jobs Module
 * 
 * This module provides background job processing for:
 * - AI Content Moderation
 * - Media Transcoding
 * - CDN Cache Invalidation
 * - Thumbnail Generation
 * - Content Archival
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
  AI_MODERATION = 'ai-moderation',
  MEDIA_TRANSCODE = 'media-transcode',
  CDN_CACHE_INVALIDATION = 'cdn-cache-invalidation',
  THUMBNAIL_GENERATION = 'thumbnail-generation',
  CONTENT_ARCHIVAL = 'content-archival',
}

// Queue names
export const CONTENT_QUEUE = 'content-creation-jobs';

// Queue configuration
const defaultJobOptions = {
  attempts: 3,
  backoff: {
    type: 'exponential' as const,
    delay: 1000,
  },
  removeOnComplete: {
    count: 1000,
    age: 24 * 60 * 60, // 24 hours
  },
  removeOnFail: {
    count: 5000,
  },
};

// Create main queue
export const contentQueue = new Queue(CONTENT_QUEUE, {
  connection,
  defaultJobOptions,
});

// Create queue scheduler for delayed jobs
export const contentQueueScheduler = new QueueScheduler(CONTENT_QUEUE, {
  connection,
});

// Job data interfaces
export interface AIModerationJobData {
  contentId: string;
  contentType: 'text' | 'image' | 'video' | 'audio';
  contentUrl?: string;
  textContent?: string;
  userId: string;
  priority?: 'high' | 'normal' | 'low';
}

export interface MediaTranscodeJobData {
  assetId: string;
  sourceUrl: string;
  outputFormats: Array<{
    format: 'mp4' | 'webm' | 'hls' | 'dash';
    quality: '480p' | '720p' | '1080p' | '4k';
    bitrate?: number;
  }>;
  userId: string;
  callbackUrl?: string;
}

export interface CDNCacheInvalidationJobData {
  urls: string[];
  patterns?: string[];
  tags?: string[];
  invalidationType: 'soft' | 'hard';
}

export interface ThumbnailGenerationJobData {
  assetId: string;
  sourceUrl: string;
  sizes: Array<{
    width: number;
    height: number;
    format: 'webp' | 'jpeg' | 'png';
    quality?: number;
  }>;
  userId: string;
  timestamp?: number; // For video thumbnail extraction
}

export interface ContentArchivalJobData {
  contentId: string;
  contentType: string;
  archiveReason: 'age' | 'policy' | 'user_request' | 'legal';
  retentionDays?: number;
  deleteOriginal: boolean;
}

// Job result types
export interface JobResult {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
  duration: number;
}

// Add job helper functions
export async function addAIModerationJob(data: AIModerationJobData): Promise<Job> {
  const priority = data.priority === 'high' ? 1 : data.priority === 'low' ? 10 : 5;
  return contentQueue.add(JobType.AI_MODERATION, data, { priority });
}

export async function addMediaTranscodeJob(data: MediaTranscodeJobData): Promise<Job> {
  return contentQueue.add(JobType.MEDIA_TRANSCODE, data, {
    timeout: 30 * 60 * 1000, // 30 minutes timeout for transcoding
  });
}

export async function addCDNCacheInvalidationJob(
  data: CDNCacheInvalidationJobData,
  delay?: number
): Promise<Job> {
  return contentQueue.add(JobType.CDN_CACHE_INVALIDATION, data, {
    delay: delay || 0,
    priority: 1, // High priority
  });
}

export async function addThumbnailGenerationJob(data: ThumbnailGenerationJobData): Promise<Job> {
  return contentQueue.add(JobType.THUMBNAIL_GENERATION, data, {
    timeout: 5 * 60 * 1000, // 5 minutes timeout
  });
}

export async function addContentArchivalJob(
  data: ContentArchivalJobData,
  scheduledFor?: Date
): Promise<Job> {
  return contentQueue.add(JobType.CONTENT_ARCHIVAL, data, {
    delay: scheduledFor ? scheduledFor.getTime() - Date.now() : 0,
  });
}

// Bulk add jobs
export async function addBulkJobs(
  jobs: Array<{ type: JobType; data: unknown }>
): Promise<Job[]> {
  const bulkJobs = jobs.map(({ type, data }) => ({
    name: type,
    data,
  }));
  return contentQueue.addBulk(bulkJobs);
}

// Queue utilities
export async function getQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    contentQueue.getWaitingCount(),
    contentQueue.getActiveCount(),
    contentQueue.getCompletedCount(),
    contentQueue.getFailedCount(),
    contentQueue.getDelayedCount(),
  ]);

  return {
    waiting,
    active,
    completed,
    failed,
    delayed,
    total: waiting + active + delayed,
  };
}

export async function cleanOldJobs(gracePeriod: number = 24 * 60 * 60 * 1000) {
  const cleaned = await contentQueue.clean(gracePeriod, 1000, 'completed');
  logger.info(`Cleaned ${cleaned.length} completed jobs`);
  return cleaned.length;
}

export async function pauseQueue() {
  await contentQueue.pause();
  logger.info('Content queue paused');
}

export async function resumeQueue() {
  await contentQueue.resume();
  logger.info('Content queue resumed');
}

export async function drainQueue() {
  await contentQueue.drain();
  logger.info('Content queue drained');
}

// Graceful shutdown
export async function closeQueues() {
  await contentQueue.close();
  await contentQueueScheduler.close();
  await connection.quit();
  logger.info('Job queues closed');
}
