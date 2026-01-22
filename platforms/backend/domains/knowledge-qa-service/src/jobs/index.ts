/**
 * Knowledge QA Service - Background Jobs Module
 * 
 * This module provides background job processing for:
 * - Answer Quality Scoring (AI-powered evaluation)
 * - Expert Matching (match questions to domain experts)
 * - Knowledge Graph Updates (build/maintain knowledge graph)
 * - Auto-Tagging (AI topic/tag extraction)
 * - Stale Answer Flagging (identify outdated content)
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
  ANSWER_QUALITY_SCORING = 'answer-quality-scoring',
  EXPERT_MATCHING = 'expert-matching',
  KNOWLEDGE_GRAPH_UPDATE = 'knowledge-graph-update',
  AUTO_TAGGING = 'auto-tagging',
  STALE_ANSWER_FLAGGING = 'stale-answer-flagging',
}

// Queue name
export const KNOWLEDGE_QA_QUEUE = 'knowledge-qa-jobs';
export const QUEUE_NAME = KNOWLEDGE_QA_QUEUE;

// Type aliases for worker compatibility
export type KnowledgeQAJobType = JobType;
export type KnowledgeQAJobData = AnswerQualityScoringData | ExpertMatchingData | KnowledgeGraphUpdateData | AutoTaggingData | StaleAnswerFlaggingData;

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

// Create queue
export const knowledgeQAQueue = new Queue(KNOWLEDGE_QA_QUEUE, {
  connection,
  defaultJobOptions,
});

// Queue scheduler
export const knowledgeQAScheduler = new QueueScheduler(KNOWLEDGE_QA_QUEUE, {
  connection,
});

// Job data interfaces
export interface AnswerQualityScoringData {
  answerId: string;
  questionId: string;
  answerContent: string;
  questionContent: string;
  userId: string;
  recalculate?: boolean;
}

export interface ExpertMatchingData {
  questionId: string;
  questionContent: string;
  tags: string[];
  urgency: 'low' | 'normal' | 'high' | 'critical';
  maxExperts?: number;
}

export interface KnowledgeGraphUpdateData {
  entityType: 'question' | 'answer' | 'topic' | 'user';
  entityId: string;
  action: 'add' | 'update' | 'remove' | 'reindex';
  relatedEntities?: Array<{ type: string; id: string; relation: string }>;
}

export interface AutoTaggingData {
  contentId: string;
  contentType: 'question' | 'answer' | 'article';
  content: string;
  existingTags?: string[];
  suggestOnly?: boolean;
}

export interface StaleAnswerFlaggingData {
  scope?: 'scheduled' | 'single';
  answerId?: string;
  topicFilter?: string[];
  olderThanDays?: number;
  minAgeDays?: number;
  batchSize?: number;
  checkExternalLinks?: boolean;
  checkCodeSnippets?: boolean;
}

// Job result
export interface JobResult {
  success: boolean;
  data?: Record<string, unknown>;
  error?: string;
  duration: number;
}

// Add job functions
export async function addAnswerQualityScoringJob(
  data: AnswerQualityScoringData
): Promise<Job> {
  return knowledgeQAQueue.add(JobType.ANSWER_QUALITY_SCORING, data, {
    priority: 2,
  });
}

export async function addExpertMatchingJob(
  data: ExpertMatchingData
): Promise<Job> {
  const priority = data.urgency === 'critical' ? 1 : 
                   data.urgency === 'high' ? 2 : 
                   data.urgency === 'low' ? 5 : 3;
  return knowledgeQAQueue.add(JobType.EXPERT_MATCHING, data, { priority });
}

export async function addKnowledgeGraphUpdateJob(
  data: KnowledgeGraphUpdateData
): Promise<Job> {
  return knowledgeQAQueue.add(JobType.KNOWLEDGE_GRAPH_UPDATE, data);
}

export async function addAutoTaggingJob(data: AutoTaggingData): Promise<Job> {
  return knowledgeQAQueue.add(JobType.AUTO_TAGGING, data);
}

export async function addStaleAnswerFlaggingJob(
  data: StaleAnswerFlaggingData
): Promise<Job> {
  return knowledgeQAQueue.add(JobType.STALE_ANSWER_FLAGGING, data, {
    timeout: 30 * 60 * 1000, // 30 min for batch job
  });
}

// Schedule recurring jobs
export async function scheduleRecurringJobs() {
  // Run stale answer detection daily at 4 AM
  await knowledgeQAQueue.add(
    JobType.STALE_ANSWER_FLAGGING,
    {
      olderThanDays: 365,
      checkExternalLinks: true,
      checkCodeSnippets: true,
    },
    { repeat: { cron: '0 4 * * *' }, jobId: 'daily-stale-check' }
  );

  // Knowledge graph reindex weekly on Sunday at 3 AM
  await knowledgeQAQueue.add(
    JobType.KNOWLEDGE_GRAPH_UPDATE,
    {
      entityType: 'topic',
      entityId: 'all',
      action: 'reindex',
    },
    { repeat: { cron: '0 3 * * 0' }, jobId: 'weekly-graph-reindex' }
  );

  logger.info('Scheduled recurring knowledge QA jobs');
}

// Queue utilities
export async function getQueueStats() {
  const [waiting, active, completed, failed, delayed] = await Promise.all([
    knowledgeQAQueue.getWaitingCount(),
    knowledgeQAQueue.getActiveCount(),
    knowledgeQAQueue.getCompletedCount(),
    knowledgeQAQueue.getFailedCount(),
    knowledgeQAQueue.getDelayedCount(),
  ]);
  return { waiting, active, completed, failed, delayed };
}

// Graceful shutdown
export async function closeQueues() {
  await knowledgeQAQueue.close();
  await knowledgeQAScheduler.close();
  await connection.quit();
  logger.info('Knowledge QA queues closed');
}
