/**
 * AI Content Moderation Processor
 * 
 * Uses AI/ML models to automatically detect and flag:
 * - Inappropriate/NSFW content
 * - Hate speech and harassment
 * - Spam and promotional content
 * - Copyright violations
 * - Violence and harmful content
 */

import { Job } from 'bullmq';
import type { AIModerationJobData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Moderation result interface
interface ModerationResult {
  safe: boolean;
  scores: {
    nsfw: number;
    violence: number;
    hate: number;
    spam: number;
    copyright: number;
  };
  flags: string[];
  confidence: number;
  recommendation: 'approve' | 'review' | 'reject';
  details?: Record<string, unknown>;
}

// AI Moderation Service (placeholder for actual AI integration)
class AIModerationService {
  private readonly textModelEndpoint: string;
  private readonly imageModelEndpoint: string;
  private readonly videoModelEndpoint: string;
  
  constructor() {
    this.textModelEndpoint = process.env.AI_TEXT_MODERATION_ENDPOINT || 'http://ai-gateway:8080/moderate/text';
    this.imageModelEndpoint = process.env.AI_IMAGE_MODERATION_ENDPOINT || 'http://ai-gateway:8080/moderate/image';
    this.videoModelEndpoint = process.env.AI_VIDEO_MODERATION_ENDPOINT || 'http://ai-gateway:8080/moderate/video';
  }

  async moderateText(text: string): Promise<ModerationResult> {
    try {
      const response = await fetch(this.textModelEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!response.ok) {
        throw new Error(`Text moderation failed: ${response.statusText}`);
      }

      const result = await response.json() as ModerationResult;
      return result;
    } catch (error) {
      logger.error('Text moderation error', { error: String(error) });
      // Return a review flag on error to ensure human review
      return this.getDefaultReviewResult();
    }
  }

  async moderateImage(imageUrl: string): Promise<ModerationResult> {
    try {
      const response = await fetch(this.imageModelEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl }),
      });

      if (!response.ok) {
        throw new Error(`Image moderation failed: ${response.statusText}`);
      }

      const result = await response.json() as ModerationResult;
      return result;
    } catch (error) {
      logger.error('Image moderation error', { error: String(error) });
      return this.getDefaultReviewResult();
    }
  }

  async moderateVideo(videoUrl: string): Promise<ModerationResult> {
    try {
      // Video moderation samples frames and audio
      const response = await fetch(this.videoModelEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoUrl }),
      });

      if (!response.ok) {
        throw new Error(`Video moderation failed: ${response.statusText}`);
      }

      const result = await response.json() as ModerationResult;
      return result;
    } catch (error) {
      logger.error('Video moderation error', { error: String(error) });
      return this.getDefaultReviewResult();
    }
  }

  async moderateAudio(audioUrl: string): Promise<ModerationResult> {
    try {
      // Audio moderation transcribes and analyzes
      const response = await fetch(`${this.textModelEndpoint}/audio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audioUrl }),
      });

      if (!response.ok) {
        throw new Error(`Audio moderation failed: ${response.statusText}`);
      }

      const result = await response.json() as ModerationResult;
      return result;
    } catch (error) {
      logger.error('Audio moderation error', { error: String(error) });
      return this.getDefaultReviewResult();
    }
  }

  private getDefaultReviewResult(): ModerationResult {
    return {
      safe: false,
      scores: { nsfw: 0, violence: 0, hate: 0, spam: 0, copyright: 0 },
      flags: ['moderation_error'],
      confidence: 0,
      recommendation: 'review',
      details: { error: 'Moderation service unavailable, requires human review' },
    };
  }
}

// Repository for storing moderation results
interface ContentModerationRepository {
  saveModerationResult(
    contentId: string,
    result: ModerationResult
  ): Promise<void>;
  flagContent(contentId: string, reason: string): Promise<void>;
  approveContent(contentId: string): Promise<void>;
  rejectContent(contentId: string, reason: string): Promise<void>;
  queueForHumanReview(contentId: string, priority: string): Promise<void>;
}

// Mock repository (would be injected in production)
class ContentModerationRepositoryImpl implements ContentModerationRepository {
  async saveModerationResult(contentId: string, result: ModerationResult): Promise<void> {
    // Save to database
    logger.info(`Saved moderation result for content ${contentId}`, { result });
  }

  async flagContent(contentId: string, reason: string): Promise<void> {
    logger.info(`Flagged content ${contentId}: ${reason}`);
  }

  async approveContent(contentId: string): Promise<void> {
    logger.info(`Auto-approved content ${contentId}`);
  }

  async rejectContent(contentId: string, reason: string): Promise<void> {
    logger.info(`Auto-rejected content ${contentId}: ${reason}`);
  }

  async queueForHumanReview(contentId: string, priority: string): Promise<void> {
    logger.info(`Queued content ${contentId} for human review with priority ${priority}`);
  }
}

// Processor function
export async function processAIModerationJob(
  job: Job<AIModerationJobData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { contentId, contentType, contentUrl, textContent, userId, priority } = job.data;

  logger.info(`Processing AI moderation job for content ${contentId}`, {
    contentType,
    userId,
    priority,
  });

  const aiService = new AIModerationService();
  const repository = new ContentModerationRepositoryImpl();

  try {
    let result: ModerationResult;

    // Route to appropriate moderation service based on content type
    switch (contentType) {
      case 'text':
        if (!textContent) {
          throw new Error('Text content required for text moderation');
        }
        result = await aiService.moderateText(textContent);
        break;

      case 'image':
        if (!contentUrl) {
          throw new Error('Content URL required for image moderation');
        }
        result = await aiService.moderateImage(contentUrl);
        break;

      case 'video':
        if (!contentUrl) {
          throw new Error('Content URL required for video moderation');
        }
        result = await aiService.moderateVideo(contentUrl);
        break;

      case 'audio':
        if (!contentUrl) {
          throw new Error('Content URL required for audio moderation');
        }
        result = await aiService.moderateAudio(contentUrl);
        break;

      default:
        throw new Error(`Unsupported content type: ${contentType}`);
    }

    // Save moderation result
    await repository.saveModerationResult(contentId, result);

    // Take action based on recommendation
    switch (result.recommendation) {
      case 'approve':
        await repository.approveContent(contentId);
        break;

      case 'reject':
        await repository.rejectContent(contentId, result.flags.join(', '));
        break;

      case 'review':
        await repository.queueForHumanReview(contentId, priority || 'normal');
        break;
    }

    const duration = Date.now() - startTime;
    logger.info(`AI moderation completed for content ${contentId}`, {
      duration,
      recommendation: result.recommendation,
      confidence: result.confidence,
    });

    return {
      success: true,
      data: {
        contentId,
        recommendation: result.recommendation,
        scores: result.scores,
        flags: result.flags,
        confidence: result.confidence,
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error(`AI moderation failed for content ${contentId}`, {
      error: errorMessage,
      duration,
    });

    // Queue for human review on failure
    await repository.queueForHumanReview(contentId, 'high');

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processAIModerationJob;
