/**
 * Expert Matching Processor
 * 
 * Matches questions to domain experts:
 * - Skill/expertise matching
 * - Availability consideration
 * - Response rate history
 * - Load balancing across experts
 */

import { Job } from 'bullmq';
import { ExpertMatchingData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Expert profile
interface Expert {
  userId: string;
  username: string;
  expertise: string[];
  expertiseScores: Map<string, number>; // topic -> score (0-100)
  reputation: number;
  responseRate: number; // percentage of assigned questions answered
  avgResponseTime: number; // in hours
  currentLoad: number; // pending assigned questions
  maxLoad: number;
  available: boolean;
  lastActive: Date;
}

// Match result
interface ExpertMatch {
  expertId: string;
  matchScore: number;
  matchReasons: string[];
  estimatedResponseTime: number; // hours
}

// Expert matching service
class ExpertMatchingService {
  async findExperts(
    questionContent: string,
    tags: string[],
    maxExperts: number
  ): Promise<ExpertMatch[]> {
    // Get all available experts
    const experts = await this.getAvailableExperts(tags);

    if (experts.length === 0) {
      logger.warn('No available experts found for tags', { tags });
      return [];
    }

    // Score each expert
    const scoredExperts = experts.map(expert => 
      this.scoreExpert(expert, questionContent, tags)
    );

    // Sort by score and take top N
    scoredExperts.sort((a, b) => b.matchScore - a.matchScore);

    return scoredExperts.slice(0, maxExperts);
  }

  private async getAvailableExperts(tags: string[]): Promise<Expert[]> {
    // In production, query database for experts with relevant skills
    // who are available and not at capacity

    // Mock experts
    return [
      {
        userId: 'expert-1',
        username: 'john_expert',
        expertise: ['typescript', 'react', 'nodejs', 'architecture'],
        expertiseScores: new Map([
          ['typescript', 95],
          ['react', 90],
          ['nodejs', 85],
          ['architecture', 80],
        ]),
        reputation: 4850,
        responseRate: 92,
        avgResponseTime: 2.5,
        currentLoad: 3,
        maxLoad: 10,
        available: true,
        lastActive: new Date(Date.now() - 30 * 60 * 1000), // 30 min ago
      },
      {
        userId: 'expert-2',
        username: 'jane_dev',
        expertise: ['python', 'machine-learning', 'data-science', 'tensorflow'],
        expertiseScores: new Map([
          ['python', 98],
          ['machine-learning', 95],
          ['data-science', 92],
          ['tensorflow', 88],
        ]),
        reputation: 5200,
        responseRate: 88,
        avgResponseTime: 4.0,
        currentLoad: 5,
        maxLoad: 8,
        available: true,
        lastActive: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      },
      {
        userId: 'expert-3',
        username: 'sam_fullstack',
        expertise: ['javascript', 'typescript', 'vue', 'postgresql'],
        expertiseScores: new Map([
          ['javascript', 92],
          ['typescript', 88],
          ['vue', 85],
          ['postgresql', 80],
        ]),
        reputation: 3200,
        responseRate: 95,
        avgResponseTime: 1.5,
        currentLoad: 2,
        maxLoad: 6,
        available: true,
        lastActive: new Date(Date.now() - 15 * 60 * 1000), // 15 min ago
      },
    ];
  }

  private scoreExpert(
    expert: Expert,
    questionContent: string,
    tags: string[]
  ): ExpertMatch {
    const matchReasons: string[] = [];
    let score = 0;

    // 1. Expertise match (40% weight)
    let expertiseScore = 0;
    const matchedTags: string[] = [];
    for (const tag of tags) {
      const tagLower = tag.toLowerCase();
      if (expert.expertiseScores.has(tagLower)) {
        expertiseScore += expert.expertiseScores.get(tagLower) || 0;
        matchedTags.push(tag);
      } else if (expert.expertise.some(e => e.includes(tagLower) || tagLower.includes(e))) {
        expertiseScore += 50; // Partial match
        matchedTags.push(tag);
      }
    }
    if (matchedTags.length > 0) {
      expertiseScore /= tags.length;
      matchReasons.push(`Expert in ${matchedTags.join(', ')}`);
    }
    score += expertiseScore * 0.4;

    // 2. Response rate (20% weight)
    score += expert.responseRate * 0.2;
    if (expert.responseRate > 90) {
      matchReasons.push('High response rate');
    }

    // 3. Availability/load (15% weight)
    const loadFactor = 1 - (expert.currentLoad / expert.maxLoad);
    score += loadFactor * 100 * 0.15;
    if (loadFactor > 0.7) {
      matchReasons.push('Currently available');
    }

    // 4. Reputation (15% weight)
    const reputationScore = Math.min(100, expert.reputation / 50);
    score += reputationScore * 0.15;
    if (expert.reputation > 3000) {
      matchReasons.push('Highly reputed');
    }

    // 5. Recent activity (10% weight)
    const hoursSinceActive = (Date.now() - expert.lastActive.getTime()) / (1000 * 60 * 60);
    const activityScore = hoursSinceActive < 1 ? 100 : 
                         hoursSinceActive < 6 ? 80 :
                         hoursSinceActive < 24 ? 50 : 20;
    score += activityScore * 0.1;
    if (hoursSinceActive < 1) {
      matchReasons.push('Recently active');
    }

    return {
      expertId: expert.userId,
      matchScore: Math.round(score),
      matchReasons,
      estimatedResponseTime: expert.avgResponseTime * (1 + expert.currentLoad * 0.1),
    };
  }
}

// Notification service
class ExpertNotificationService {
  async notifyExpert(
    expertId: string,
    questionId: string,
    questionSummary: string
  ): Promise<boolean> {
    logger.info('Notifying expert about question', {
      expertId,
      questionId,
    });
    return true;
  }

  async notifyAsker(
    askerId: string,
    questionId: string,
    expertsAssigned: number
  ): Promise<boolean> {
    logger.info('Notifying asker about expert assignment', {
      askerId,
      questionId,
      expertsAssigned,
    });
    return true;
  }
}

// Repository
interface ExpertMatchRepository {
  saveExpertAssignments(
    questionId: string,
    matches: ExpertMatch[]
  ): Promise<void>;
  incrementExpertLoad(expertId: string): Promise<void>;
  getQuestionAsker(questionId: string): Promise<string>;
}

class ExpertMatchRepositoryImpl implements ExpertMatchRepository {
  async saveExpertAssignments(
    questionId: string,
    matches: ExpertMatch[]
  ): Promise<void> {
    logger.info('Saved expert assignments', {
      questionId,
      expertCount: matches.length,
    });
  }

  async incrementExpertLoad(expertId: string): Promise<void> {
    logger.debug('Incremented expert load', { expertId });
  }

  async getQuestionAsker(questionId: string): Promise<string> {
    return 'user-asker-123';
  }
}

// Processor function
export async function processExpertMatchingJob(
  job: Job<ExpertMatchingData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { questionId, questionContent, tags, urgency, maxExperts = 3 } = job.data;

  logger.info('Processing expert matching', {
    questionId,
    tags,
    urgency,
  });

  const matchingService = new ExpertMatchingService();
  const notificationService = new ExpertNotificationService();
  const repository = new ExpertMatchRepositoryImpl();

  try {
    // Find matching experts
    const matches = await matchingService.findExperts(
      questionContent,
      tags,
      maxExperts
    );

    await job.updateProgress(50);

    if (matches.length === 0) {
      logger.warn('No experts matched for question', { questionId, tags });
      return {
        success: true,
        data: { questionId, expertsMatched: 0, reason: 'No matching experts available' },
        duration: Date.now() - startTime,
      };
    }

    // Save assignments
    await repository.saveExpertAssignments(questionId, matches);

    // Update expert loads
    for (const match of matches) {
      await repository.incrementExpertLoad(match.expertId);
    }

    // Notify experts
    const questionSummary = questionContent.substring(0, 150) + '...';
    for (const match of matches) {
      await notificationService.notifyExpert(
        match.expertId,
        questionId,
        questionSummary
      );
    }

    // Notify asker
    const askerId = await repository.getQuestionAsker(questionId);
    await notificationService.notifyAsker(askerId, questionId, matches.length);

    await job.updateProgress(100);

    const duration = Date.now() - startTime;
    logger.info('Expert matching completed', {
      questionId,
      expertsMatched: matches.length,
      duration,
    });

    return {
      success: true,
      data: {
        questionId,
        expertsMatched: matches.length,
        matches: matches.map(m => ({
          expertId: m.expertId,
          score: m.matchScore,
          estimatedResponseTime: m.estimatedResponseTime,
        })),
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Expert matching failed', { questionId, error: errorMessage });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processExpertMatchingJob;
