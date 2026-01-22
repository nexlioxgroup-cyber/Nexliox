/**
 * Answer Quality Scoring Processor
 * 
 * AI-powered evaluation of answer quality:
 * - Relevance to question
 * - Accuracy of information
 * - Completeness and depth
 * - Clarity and readability
 * - Source citation quality
 */

import { Job } from 'bullmq';
import { AnswerQualityScoringData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Quality score breakdown
interface QualityScore {
  overall: number; // 0-100
  relevance: number;
  accuracy: number;
  completeness: number;
  clarity: number;
  citations: number;
  breakdown: {
    keyPointsCovered: string[];
    missingPoints: string[];
    strengths: string[];
    improvements: string[];
  };
  confidence: number;
}

// Quality scoring service using AI
class AnswerQualityService {
  private aiEndpoint: string;

  constructor() {
    this.aiEndpoint = process.env.AI_GATEWAY_URL || 'http://ai-gateway:8080';
  }

  async scoreAnswer(
    answer: string,
    question: string
  ): Promise<QualityScore> {
    try {
      // In production, call AI model for analysis
      // const response = await fetch(`${this.aiEndpoint}/analyze/answer-quality`, {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ answer, question }),
      // });

      // Heuristic-based scoring as fallback
      const scores = this.calculateHeuristicScores(answer, question);
      
      return scores;
    } catch (error) {
      logger.error('AI quality scoring failed, using heuristics', { error });
      return this.calculateHeuristicScores(answer, question);
    }
  }

  private calculateHeuristicScores(answer: string, question: string): QualityScore {
    const questionWords = question.toLowerCase().split(/\s+/);
    const answerWords = answer.toLowerCase().split(/\s+/);
    const answerLength = answer.length;

    // Relevance: keyword overlap
    const questionKeywords = this.extractKeywords(question);
    const answerKeywords = this.extractKeywords(answer);
    const keywordOverlap = questionKeywords.filter(k => 
      answerKeywords.includes(k)
    ).length;
    const relevance = Math.min(100, (keywordOverlap / Math.max(questionKeywords.length, 1)) * 100 + 20);

    // Completeness: based on length and structure
    let completeness = 50;
    if (answerLength > 200) completeness += 15;
    if (answerLength > 500) completeness += 15;
    if (answerLength > 1000) completeness += 10;
    if (answer.includes('```')) completeness += 5; // Code block
    if (/\n\s*[-*]\s/.test(answer)) completeness += 5; // Bullet points
    completeness = Math.min(100, completeness);

    // Clarity: sentence structure and formatting
    const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const avgSentenceLength = answerWords.length / Math.max(sentences.length, 1);
    let clarity = 70;
    if (avgSentenceLength < 25) clarity += 10; // Not too long sentences
    if (avgSentenceLength > 5) clarity += 10; // Not too short sentences
    if (answer.includes('\n\n')) clarity += 5; // Paragraphs
    clarity = Math.min(100, clarity);

    // Citations: check for links/references
    const hasLinks = /https?:\/\//.test(answer);
    const hasReferences = /\[\d+\]|reference|source|see also/i.test(answer);
    let citations = 30;
    if (hasLinks) citations += 40;
    if (hasReferences) citations += 30;
    citations = Math.min(100, citations);

    // Accuracy: harder to determine without domain knowledge
    // In production, this would use fact-checking AI
    const accuracy = 70; // Default to 70

    // Overall weighted score
    const overall = Math.round(
      relevance * 0.25 +
      accuracy * 0.25 +
      completeness * 0.20 +
      clarity * 0.20 +
      citations * 0.10
    );

    // Generate feedback
    const strengths: string[] = [];
    const improvements: string[] = [];

    if (relevance > 70) strengths.push('Addresses the question directly');
    else improvements.push('Could be more focused on the specific question');

    if (completeness > 70) strengths.push('Comprehensive coverage of the topic');
    else improvements.push('Consider adding more detail or examples');

    if (clarity > 70) strengths.push('Well-structured and easy to read');
    else improvements.push('Could benefit from better organization');

    if (citations > 50) strengths.push('Includes supporting references');
    else improvements.push('Adding sources would strengthen the answer');

    return {
      overall,
      relevance,
      accuracy,
      completeness,
      clarity,
      citations,
      breakdown: {
        keyPointsCovered: questionKeywords.filter(k => answerKeywords.includes(k)),
        missingPoints: questionKeywords.filter(k => !answerKeywords.includes(k)).slice(0, 3),
        strengths,
        improvements,
      },
      confidence: 0.75,
    };
  }

  private extractKeywords(text: string): string[] {
    // Simple keyword extraction
    const stopWords = new Set([
      'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
      'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
      'should', 'may', 'might', 'must', 'can', 'to', 'of', 'in', 'for',
      'on', 'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during',
      'before', 'after', 'above', 'below', 'between', 'under', 'again',
      'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why',
      'how', 'all', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
      'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
      'just', 'what', 'which', 'who', 'this', 'that', 'these', 'those', 'it',
      'i', 'me', 'my', 'you', 'your', 'we', 'our', 'they', 'their',
    ]);

    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.has(word));
  }
}

// Repository
interface AnswerRepository {
  updateQualityScore(answerId: string, score: QualityScore): Promise<void>;
  triggerBadgeCheck(userId: string): Promise<void>;
  updateAnswerRanking(questionId: string): Promise<void>;
}

class AnswerRepositoryImpl implements AnswerRepository {
  async updateQualityScore(answerId: string, score: QualityScore): Promise<void> {
    logger.info('Updated answer quality score', {
      answerId,
      overall: score.overall,
    });
  }

  async triggerBadgeCheck(userId: string): Promise<void> {
    logger.info('Triggered badge check for user', { userId });
  }

  async updateAnswerRanking(questionId: string): Promise<void> {
    logger.info('Updated answer rankings for question', { questionId });
  }
}

// Processor function
export async function processAnswerQualityScoringJob(
  job: Job<AnswerQualityScoringData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { answerId, questionId, answerContent, questionContent, userId } = job.data;

  logger.info('Processing answer quality scoring', { answerId, questionId });

  const qualityService = new AnswerQualityService();
  const repository = new AnswerRepositoryImpl();

  try {
    // Score the answer
    const score = await qualityService.scoreAnswer(answerContent, questionContent);

    await job.updateProgress(70);

    // Save score
    await repository.updateQualityScore(answerId, score);

    // Update answer rankings for the question
    await repository.updateAnswerRanking(questionId);

    // Check if user earned any badges
    if (score.overall >= 80) {
      await repository.triggerBadgeCheck(userId);
    }

    await job.updateProgress(100);

    const duration = Date.now() - startTime;
    logger.info('Answer quality scoring completed', {
      answerId,
      score: score.overall,
      duration,
    });

    return {
      success: true,
      data: {
        answerId,
        score: score.overall,
        breakdown: score,
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Answer quality scoring failed', { answerId, error: errorMessage });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processAnswerQualityScoringJob;
