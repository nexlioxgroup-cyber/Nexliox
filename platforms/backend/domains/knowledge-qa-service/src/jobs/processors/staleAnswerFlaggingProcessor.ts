/**
 * Stale Answer Flagging Processor
 * 
 * Identifies outdated content:
 * - Broken link detection
 * - Outdated code/library versions
 * - Deprecated API mentions
 * - Time-sensitive accuracy check
 */

import { Job } from 'bullmq';
import { StaleAnswerFlaggingData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Stale indicator types
type StaleReason = 
  | 'broken_links'
  | 'outdated_version'
  | 'deprecated_api'
  | 'old_syntax'
  | 'age'
  | 'low_engagement'
  | 'superseded';

interface StaleIndicator {
  reason: StaleReason;
  severity: 'low' | 'medium' | 'high';
  details: string;
  suggestion?: string;
}

interface Answer {
  id: string;
  content: string;
  createdAt: Date;
  lastEditedAt: Date;
  viewCount: number;
  upvotes: number;
  downvotes: number;
  authorId: string;
  questionId: string;
}

// Link checker service
class LinkCheckerService {
  private readonly linkPattern = /https?:\/\/[^\s\)]+/gi;

  async checkLinks(content: string): Promise<Array<{ url: string; status: 'ok' | 'broken' | 'redirect' }>> {
    const links = content.match(this.linkPattern) || [];
    const results: Array<{ url: string; status: 'ok' | 'broken' | 'redirect' }> = [];

    for (const url of links.slice(0, 10)) { // Limit to 10 links
      try {
        // In production: Actually check the link
        // const response = await fetch(url, { method: 'HEAD' });
        // status = response.ok ? 'ok' : response.status >= 300 && response.status < 400 ? 'redirect' : 'broken';
        
        // Mock check
        const status = Math.random() > 0.1 ? 'ok' : 'broken';
        results.push({ url, status });
      } catch {
        results.push({ url, status: 'broken' });
      }
    }

    return results;
  }
}

// Version checker service
class VersionCheckerService {
  private readonly versionPatterns: Map<string, { pattern: RegExp; currentMajor: number }> = new Map([
    ['react', { pattern: /react[\s@:]+(\d+)\.(\d+)/i, currentMajor: 18 }],
    ['vue', { pattern: /vue[\s@:]+(\d+)\.(\d+)/i, currentMajor: 3 }],
    ['angular', { pattern: /angular[\s@:]+(\d+)/i, currentMajor: 17 }],
    ['node', { pattern: /node[\s\.js]*[\s@:]+v?(\d+)/i, currentMajor: 20 }],
    ['typescript', { pattern: /typescript[\s@:]+(\d+)\.(\d+)/i, currentMajor: 5 }],
    ['python', { pattern: /python[\s@:]+(\d+)\.(\d+)/i, currentMajor: 3 }],
    ['webpack', { pattern: /webpack[\s@:]+(\d+)/i, currentMajor: 5 }],
    ['next', { pattern: /next[\s\.js]*[\s@:]+(\d+)/i, currentMajor: 14 }],
  ]);

  checkOutdatedVersions(content: string): Array<{ tech: string; mentioned: number; current: number }> {
    const outdated: Array<{ tech: string; mentioned: number; current: number }> = [];

    for (const [tech, { pattern, currentMajor }] of this.versionPatterns) {
      const match = content.match(pattern);
      if (match) {
        const mentionedMajor = parseInt(match[1], 10);
        if (mentionedMajor < currentMajor - 1) { // Allow one major version behind
          outdated.push({
            tech,
            mentioned: mentionedMajor,
            current: currentMajor,
          });
        }
      }
    }

    return outdated;
  }
}

// Deprecated API checker
class DeprecatedApiCheckerService {
  private readonly deprecatedPatterns: Array<{ pattern: RegExp; replacement: string; since: string }> = [
    // JavaScript
    { pattern: /document\.write\s*\(/g, replacement: 'DOM manipulation', since: 'modern browsers' },
    { pattern: /\.substr\s*\(/g, replacement: '.substring()', since: 'ES2015' },
    { pattern: /componentWillMount/g, replacement: 'useEffect/componentDidMount', since: 'React 16.3' },
    { pattern: /componentWillReceiveProps/g, replacement: 'getDerivedStateFromProps', since: 'React 16.3' },
    { pattern: /componentWillUpdate/g, replacement: 'getSnapshotBeforeUpdate', since: 'React 16.3' },
    // Node.js
    { pattern: /new Buffer\s*\(/g, replacement: 'Buffer.from()', since: 'Node 6' },
    { pattern: /require\(['"]fs['"]\)\.exists/g, replacement: 'fs.existsSync or fs.access', since: 'Node 4' },
    // Python
    { pattern: /print\s+[^(]/g, replacement: 'print()', since: 'Python 3' },
    { pattern: /\.iteritems\s*\(\)/g, replacement: '.items()', since: 'Python 3' },
    { pattern: /urllib2\./g, replacement: 'urllib.request', since: 'Python 3' },
  ];

  checkDeprecatedApis(content: string): Array<{ pattern: string; replacement: string; since: string }> {
    const deprecated: Array<{ pattern: string; replacement: string; since: string }> = [];

    for (const { pattern, replacement, since } of this.deprecatedPatterns) {
      if (pattern.test(content)) {
        deprecated.push({
          pattern: pattern.source,
          replacement,
          since,
        });
      }
    }

    return deprecated;
  }
}

// Content freshness analyzer
class FreshnessAnalyzer {
  private readonly STALE_AGE_DAYS = 365 * 2; // 2 years
  private readonly LOW_ENGAGEMENT_THRESHOLD = 0.1; // ratio

  analyzeFreshness(
    answer: Answer,
    averageEngagement: number
  ): { isStale: boolean; ageInDays: number; engagementScore: number } {
    const ageInDays = Math.floor(
      (Date.now() - answer.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    const totalVotes = answer.upvotes + answer.downvotes;
    const engagementScore = totalVotes > 0
      ? answer.upvotes / totalVotes
      : 0.5;

    const isStale = 
      ageInDays > this.STALE_AGE_DAYS ||
      (ageInDays > 365 && engagementScore < this.LOW_ENGAGEMENT_THRESHOLD);

    return { isStale, ageInDays, engagementScore };
  }
}

// Answer repository
interface AnswerRepository {
  getAnswersByAge(minAgeDays: number, limit: number): Promise<Answer[]>;
  flagAsStale(answerId: string, indicators: StaleIndicator[]): Promise<void>;
  notifyAuthor(answerId: string, authorId: string): Promise<void>;
  getAverageEngagement(): Promise<number>;
}

class AnswerRepositoryImpl implements AnswerRepository {
  async getAnswersByAge(minAgeDays: number, limit: number): Promise<Answer[]> {
    // Mock data
    return [
      {
        id: 'answer-1',
        content: 'Use React 15.x with componentWillMount...',
        createdAt: new Date(Date.now() - 800 * 24 * 60 * 60 * 1000),
        lastEditedAt: new Date(Date.now() - 700 * 24 * 60 * 60 * 1000),
        viewCount: 150,
        upvotes: 12,
        downvotes: 8,
        authorId: 'author-1',
        questionId: 'question-1',
      },
    ];
  }

  async flagAsStale(answerId: string, indicators: StaleIndicator[]): Promise<void> {
    logger.info('Flagged answer as stale', { answerId, indicatorCount: indicators.length });
  }

  async notifyAuthor(answerId: string, authorId: string): Promise<void> {
    logger.debug('Notified author about stale answer', { answerId, authorId });
  }

  async getAverageEngagement(): Promise<number> {
    return 0.75;
  }
}

// Processor function
export async function processStaleAnswerFlaggingJob(
  job: Job<StaleAnswerFlaggingData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { 
    scope = 'scheduled',
    answerId,
    minAgeDays = 365,
    batchSize = 100
  } = job.data;

  logger.info('Processing stale answer flagging', { scope, answerId, minAgeDays });

  const linkChecker = new LinkCheckerService();
  const versionChecker = new VersionCheckerService();
  const deprecatedChecker = new DeprecatedApiCheckerService();
  const freshnessAnalyzer = new FreshnessAnalyzer();
  const repository = new AnswerRepositoryImpl();

  try {
    // Get answers to check
    let answers: Answer[];
    if (scope === 'single' && answerId) {
      // Check specific answer
      answers = await repository.getAnswersByAge(0, 1);
    } else {
      // Batch check old answers
      answers = await repository.getAnswersByAge(minAgeDays, batchSize);
    }

    await job.updateProgress(20);

    const averageEngagement = await repository.getAverageEngagement();
    const flaggedAnswers: Array<{ id: string; indicators: StaleIndicator[] }> = [];

    for (let i = 0; i < answers.length; i++) {
      const answer = answers[i];
      const indicators: StaleIndicator[] = [];

      // Check for broken links
      const linkResults = await linkChecker.checkLinks(answer.content);
      const brokenLinks = linkResults.filter(l => l.status === 'broken');
      if (brokenLinks.length > 0) {
        indicators.push({
          reason: 'broken_links',
          severity: brokenLinks.length > 2 ? 'high' : 'medium',
          details: `${brokenLinks.length} broken link(s) found`,
          suggestion: 'Update or remove broken links',
        });
      }

      // Check for outdated versions
      const outdatedVersions = versionChecker.checkOutdatedVersions(answer.content);
      for (const { tech, mentioned, current } of outdatedVersions) {
        indicators.push({
          reason: 'outdated_version',
          severity: 'medium',
          details: `${tech} v${mentioned} mentioned, current is v${current}`,
          suggestion: `Update content for ${tech} v${current}`,
        });
      }

      // Check for deprecated APIs
      const deprecatedApis = deprecatedChecker.checkDeprecatedApis(answer.content);
      for (const { pattern, replacement, since } of deprecatedApis) {
        indicators.push({
          reason: 'deprecated_api',
          severity: 'medium',
          details: `Deprecated API: ${pattern}`,
          suggestion: `Use ${replacement} instead (deprecated since ${since})`,
        });
      }

      // Check freshness
      const freshness = freshnessAnalyzer.analyzeFreshness(answer, averageEngagement);
      if (freshness.isStale && freshness.ageInDays > 365) {
        indicators.push({
          reason: 'age',
          severity: freshness.ageInDays > 730 ? 'high' : 'low',
          details: `Answer is ${freshness.ageInDays} days old`,
          suggestion: 'Review and update if still relevant',
        });
      }

      if (freshness.engagementScore < 0.3 && freshness.ageInDays > 180) {
        indicators.push({
          reason: 'low_engagement',
          severity: 'low',
          details: `Low engagement score: ${(freshness.engagementScore * 100).toFixed(0)}%`,
          suggestion: 'Consider improving or deprecating',
        });
      }

      // Flag if any indicators found
      if (indicators.length > 0) {
        await repository.flagAsStale(answer.id, indicators);
        
        // Notify author for high severity
        if (indicators.some(ind => ind.severity === 'high')) {
          await repository.notifyAuthor(answer.id, answer.authorId);
        }

        flaggedAnswers.push({ id: answer.id, indicators });
      }

      await job.updateProgress(20 + Math.floor((i / answers.length) * 70));
    }

    await job.updateProgress(100);

    const duration = Date.now() - startTime;
    logger.info('Stale answer flagging completed', {
      answersChecked: answers.length,
      answersFlagged: flaggedAnswers.length,
      duration,
    });

    return {
      success: true,
      data: {
        answersChecked: answers.length,
        answersFlagged: flaggedAnswers.length,
        flaggedAnswers: flaggedAnswers.map(a => ({
          id: a.id,
          reasons: a.indicators.map(i => i.reason),
          highSeverityCount: a.indicators.filter(i => i.severity === 'high').length,
        })),
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Stale answer flagging failed', { error: errorMessage });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processStaleAnswerFlaggingJob;
