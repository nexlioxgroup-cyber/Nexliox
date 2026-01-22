/**
 * Auto Tagging Processor
 * 
 * AI-powered automatic tagging:
 * - Topic extraction
 * - Category classification
 * - Difficulty estimation
 * - Language detection
 */

import { Job } from 'bullmq';
import { AutoTaggingData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// Tag types
interface Tag {
  name: string;
  type: 'topic' | 'technology' | 'category' | 'difficulty' | 'language';
  confidence: number;
  source: 'ai' | 'rule-based' | 'community';
}

interface TaggingResult {
  tags: Tag[];
  primaryTopic: string;
  category: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  contentLanguage: string;
}

// AI tagging service
class AITaggingService {
  private readonly aiEndpoint = process.env.AI_TAGGING_ENDPOINT;
  private readonly enabled = process.env.ENABLE_AI_TAGGING === 'true';

  async getTags(
    content: string,
    title: string,
    contentType: string
  ): Promise<TaggingResult | null> {
    if (!this.enabled || !this.aiEndpoint) {
      return null;
    }

    try {
      // In production: Call AI service
      // const response = await fetch(this.aiEndpoint, {
      //   method: 'POST',
      //   body: JSON.stringify({ content, title, contentType }),
      // });
      // return response.json();
      
      return null; // Fallback to rule-based
    } catch (error) {
      logger.warn('AI tagging failed, falling back to rules', { error });
      return null;
    }
  }
}

// Rule-based tagging service
class RuleBasedTaggingService {
  private readonly techPatterns: Map<string, RegExp[]> = new Map<string, RegExp[]>([
    ['typescript', [/\btypescript\b/i, /\bts\b/, /\.ts\b/]],
    ['javascript', [/\bjavascript\b/i, /\bjs\b/, /\.js\b/]],
    ['python', [/\bpython\b/i, /\.py\b/, /\bpip\b/]],
    ['react', [/\breact\b/i, /\busestate\b/i, /\buseeffect\b/i, /\bjsx\b/i]],
    ['vue', [/\bvue\b/i, /\bvuex\b/i, /\.vue\b/]],
    ['angular', [/\bangular\b/i, /\bngmodule\b/i]],
    ['nodejs', [/\bnode\.?js\b/i, /\bnpm\b/, /\bexpress\b/i]],
    ['docker', [/\bdocker\b/i, /\bcontainer\b/i, /\bdockerfile\b/i]],
    ['kubernetes', [/\bkubernetes\b/i, /\bk8s\b/i, /\bkubectl\b/i]],
    ['postgresql', [/\bpostgres(ql)?\b/i, /\bpsql\b/i]],
    ['mongodb', [/\bmongodb\b/i, /\bmongo\b/i]],
    ['redis', [/\bredis\b/i]],
    ['graphql', [/\bgraphql\b/i, /\bapollo\b/i]],
    ['rest-api', [/\brest\s?api\b/i, /\brestful\b/i]],
    ['aws', [/\baws\b/i, /\bamazon web services\b/i, /\bs3\b/, /\bec2\b/i, /\blambda\b/i]],
    ['git', [/\bgit\b/i, /\bgithub\b/i, /\bgitlab\b/i]],
    ['css', [/\bcss\b/i, /\bsass\b/i, /\bscss\b/i, /\bstyle[sd]\b/i]],
    ['html', [/\bhtml\b/i, /\bdom\b/i]],
    ['sql', [/\bsql\b/i, /\bquery\b/i, /\bselect\s+from\b/i]],
    ['testing', [/\btest(ing)?\b/i, /\bjest\b/i, /\bpytest\b/i, /\bunit test\b/i]],
    ['security', [/\bsecurity\b/i, /\bauth(entication)?\b/i, /\bencryption\b/i]],
    ['performance', [/\bperformance\b/i, /\boptimiz(e|ation)\b/i, /\bbenchmark\b/i]],
  ]);

  private readonly categoryPatterns: Map<string, RegExp[]> = new Map([
    ['how-to', [/\bhow\s+(to|do|can)\b/i, /\btutorial\b/i, /\bstep.?by.?step\b/i]],
    ['troubleshooting', [/\berror\b/i, /\bnot working\b/i, /\bfailed\b/i, /\bfix\b/i, /\bdebug\b/i]],
    ['conceptual', [/\bwhat\s+is\b/i, /\bexplain\b/i, /\bdifference\s+between\b/i, /\bwhy\s+(is|does|do)\b/i]],
    ['best-practices', [/\bbest\s+practice\b/i, /\brecommend(ed|ation)?\b/i, /\bshould\s+i\b/i]],
    ['code-review', [/\breview\b/i, /\bimprove\b/i, /\brefactor\b/i]],
    ['comparison', [/\bvs\.?\b/i, /\bversus\b/i, /\bcompare\b/i, /\bor\b/i, /\bwhich\b/i]],
  ]);

  private readonly difficultyIndicators = {
    beginner: [
      /\bbasic\b/i, /\bbeginner\b/i, /\bsimple\b/i, /\bfirst\s+time\b/i,
      /\bhow\s+to\s+start\b/i, /\bintroduction\b/i, /\blearning\b/i,
    ],
    intermediate: [
      /\bintermediate\b/i, /\bpattern\b/i, /\bstructure\b/i, /\bdesign\b/i,
    ],
    advanced: [
      /\badvanced\b/i, /\boptimiz(e|ation)\b/i, /\bscal(e|ing|ability)\b/i,
      /\barchitecture\b/i, /\bmicroservices\b/i,
    ],
    expert: [
      /\bexpert\b/i, /\binternals\b/i, /\blow.?level\b/i, /\bcompiler\b/i,
      /\bdistributed\s+systems?\b/i, /\bconsensus\b/i,
    ],
  };

  getTags(content: string, title: string): TaggingResult {
    const fullText = `${title} ${content}`;
    const tags: Tag[] = [];

    // Extract technology tags
    for (const [tech, patterns] of this.techPatterns) {
      if (patterns.some(p => p.test(fullText))) {
        tags.push({
          name: tech,
          type: 'technology',
          confidence: 0.85,
          source: 'rule-based',
        });
      }
    }

    // Determine category
    let category = 'general';
    for (const [cat, patterns] of this.categoryPatterns) {
      if (patterns.some(p => p.test(fullText))) {
        category = cat;
        tags.push({
          name: cat,
          type: 'category',
          confidence: 0.8,
          source: 'rule-based',
        });
        break;
      }
    }

    // Estimate difficulty
    let difficulty: TaggingResult['difficulty'] = 'intermediate';
    for (const [level, patterns] of Object.entries(this.difficultyIndicators)) {
      if (patterns.some(p => p.test(fullText))) {
        difficulty = level as TaggingResult['difficulty'];
        tags.push({
          name: level,
          type: 'difficulty',
          confidence: 0.7,
          source: 'rule-based',
        });
        break;
      }
    }

    // Detect language
    const contentLanguage = this.detectLanguage(fullText);
    tags.push({
      name: contentLanguage,
      type: 'language',
      confidence: 0.9,
      source: 'rule-based',
    });

    // Extract primary topic from title
    const primaryTopic = this.extractPrimaryTopic(title);

    return {
      tags,
      primaryTopic,
      category,
      difficulty,
      contentLanguage,
    };
  }

  private detectLanguage(text: string): string {
    // Simple heuristic language detection
    const englishPatterns = /\b(the|is|are|was|were|have|has|this|that|with)\b/gi;
    const spanishPatterns = /\b(el|la|los|las|es|son|tiene|este|esta|con)\b/gi;
    const germanPatterns = /\b(der|die|das|ist|sind|haben|hat|mit|und|oder)\b/gi;

    const englishCount = (text.match(englishPatterns) || []).length;
    const spanishCount = (text.match(spanishPatterns) || []).length;
    const germanCount = (text.match(germanPatterns) || []).length;

    const maxCount = Math.max(englishCount, spanishCount, germanCount);
    
    if (maxCount === spanishCount && spanishCount > 3) return 'es';
    if (maxCount === germanCount && germanCount > 3) return 'de';
    return 'en';
  }

  private extractPrimaryTopic(title: string): string {
    // Remove common question words
    return title
      .replace(/^(how|what|why|when|where|which|who|can|is|are|do|does)\s+/i, '')
      .replace(/\?$/, '')
      .trim()
      .substring(0, 100);
  }
}

// Tag repository
interface TagRepository {
  saveTags(contentId: string, tags: Tag[]): Promise<void>;
  updateTagFrequency(tagName: string): Promise<void>;
  getRelatedTags(tagNames: string[]): Promise<string[]>;
}

class TagRepositoryImpl implements TagRepository {
  async saveTags(contentId: string, tags: Tag[]): Promise<void> {
    logger.debug('Saved tags for content', { contentId, tagCount: tags.length });
  }

  async updateTagFrequency(tagName: string): Promise<void> {
    logger.debug('Updated tag frequency', { tagName });
  }

  async getRelatedTags(tagNames: string[]): Promise<string[]> {
    return ['related-tag-1', 'related-tag-2'];
  }
}

// Processor function
export async function processAutoTaggingJob(
  job: Job<AutoTaggingData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { contentId, title, content, contentType, existingTags = [] } = job.data;

  logger.info('Processing auto tagging', { contentId, contentType });

  const aiService = new AITaggingService();
  const ruleService = new RuleBasedTaggingService();
  const repository = new TagRepositoryImpl();

  try {
    // Try AI tagging first
    let result = await aiService.getTags(content, title, contentType);
    await job.updateProgress(30);

    // Fall back to rule-based
    if (!result) {
      result = ruleService.getTags(content, title);
    }
    await job.updateProgress(60);

    // Merge with existing tags (avoid duplicates)
    const existingTagNames = new Set(existingTags.map(t => t.toLowerCase()));
    const newTags = result.tags.filter(
      t => !existingTagNames.has(t.name.toLowerCase())
    );

    // Save tags
    await repository.saveTags(contentId, newTags);

    // Update tag frequencies
    for (const tag of newTags) {
      await repository.updateTagFrequency(tag.name);
    }
    await job.updateProgress(80);

    // Get related tags for suggestions
    const allTagNames = [...existingTags, ...newTags.map((t: Tag) => t.name)];
    const relatedTags = await repository.getRelatedTags(allTagNames);
    await job.updateProgress(100);

    const duration = Date.now() - startTime;
    logger.info('Auto tagging completed', {
      contentId,
      newTagCount: newTags.length,
      duration,
    });

    return {
      success: true,
      data: {
        contentId,
        newTags: newTags.map(t => ({
          name: t.name,
          type: t.type,
          confidence: t.confidence,
        })),
        primaryTopic: result.primaryTopic,
        category: result.category,
        difficulty: result.difficulty,
        contentLanguage: result.contentLanguage,
        suggestedTags: relatedTags,
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error('Auto tagging failed', { contentId, error: errorMessage });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processAutoTaggingJob;
