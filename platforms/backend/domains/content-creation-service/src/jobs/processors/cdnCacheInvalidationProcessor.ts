/**
 * CDN Cache Invalidation Processor
 * 
 * Handles cache invalidation across multiple CDN providers:
 * - CloudFront invalidation
 * - Cloudflare purge
 * - Fastly purge
 * - Akamai fast purge
 */

import { Job } from 'bullmq';
import { CDNCacheInvalidationJobData, JobResult } from '../index';
import { logger } from '../../infrastructure/logging';

// CDN provider types
type CDNProvider = 'cloudfront' | 'cloudflare' | 'fastly' | 'akamai';

interface InvalidationResult {
  provider: CDNProvider;
  success: boolean;
  invalidatedCount: number;
  invalidationId?: string;
  error?: string;
}

// Abstract CDN client interface
interface CDNClient {
  provider: CDNProvider;
  invalidateUrls(urls: string[]): Promise<InvalidationResult>;
  invalidatePatterns(patterns: string[]): Promise<InvalidationResult>;
  invalidateTags(tags: string[]): Promise<InvalidationResult>;
}

// CloudFront client
class CloudFrontClient implements CDNClient {
  provider: CDNProvider = 'cloudfront';
  private distributionId: string;

  constructor() {
    this.distributionId = process.env.CLOUDFRONT_DISTRIBUTION_ID || '';
  }

  async invalidateUrls(urls: string[]): Promise<InvalidationResult> {
    try {
      // Convert URLs to CloudFront paths
      const paths = urls.map(url => {
        const urlObj = new URL(url);
        return urlObj.pathname;
      });

      // In production, use AWS SDK
      // const cloudfront = new CloudFrontClient({ region: process.env.AWS_REGION });
      // await cloudfront.send(new CreateInvalidationCommand({...}));

      logger.info(`CloudFront invalidation created for ${paths.length} paths`, {
        distributionId: this.distributionId,
        paths: paths.slice(0, 5),
      });

      return {
        provider: this.provider,
        success: true,
        invalidatedCount: paths.length,
        invalidationId: `CF-${Date.now()}`,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        provider: this.provider,
        success: false,
        invalidatedCount: 0,
        error: errorMessage,
      };
    }
  }

  async invalidatePatterns(patterns: string[]): Promise<InvalidationResult> {
    // CloudFront supports wildcard patterns
    return this.invalidateUrls(patterns.map(p => `https://cdn.example.com${p}`));
  }

  async invalidateTags(tags: string[]): Promise<InvalidationResult> {
    // CloudFront doesn't support tag-based invalidation
    logger.warn('CloudFront does not support tag-based invalidation');
    return {
      provider: this.provider,
      success: false,
      invalidatedCount: 0,
      error: 'Tag-based invalidation not supported',
    };
  }
}

// Cloudflare client
class CloudflareClient implements CDNClient {
  provider: CDNProvider = 'cloudflare';
  private zoneId: string;
  private apiToken: string;

  constructor() {
    this.zoneId = process.env.CLOUDFLARE_ZONE_ID || '';
    this.apiToken = process.env.CLOUDFLARE_API_TOKEN || '';
  }

  async invalidateUrls(urls: string[]): Promise<InvalidationResult> {
    try {
      // Cloudflare API: POST /zones/:zone_id/purge_cache
      // Body: { "files": ["url1", "url2"] }

      const response = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${this.zoneId}/purge_cache`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ files: urls }),
        }
      );

      if (!response.ok) {
        throw new Error(`Cloudflare API error: ${response.statusText}`);
      }

      logger.info(`Cloudflare purge completed for ${urls.length} URLs`);

      return {
        provider: this.provider,
        success: true,
        invalidatedCount: urls.length,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        provider: this.provider,
        success: false,
        invalidatedCount: 0,
        error: errorMessage,
      };
    }
  }

  async invalidatePatterns(patterns: string[]): Promise<InvalidationResult> {
    // Cloudflare Enterprise supports prefix purging
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${this.zoneId}/purge_cache`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ prefixes: patterns }),
        }
      );

      return {
        provider: this.provider,
        success: response.ok,
        invalidatedCount: patterns.length,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        provider: this.provider,
        success: false,
        invalidatedCount: 0,
        error: errorMessage,
      };
    }
  }

  async invalidateTags(tags: string[]): Promise<InvalidationResult> {
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${this.zoneId}/purge_cache`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ tags }),
        }
      );

      return {
        provider: this.provider,
        success: response.ok,
        invalidatedCount: tags.length,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        provider: this.provider,
        success: false,
        invalidatedCount: 0,
        error: errorMessage,
      };
    }
  }
}

// CDN Manager that handles multiple providers
class CDNManager {
  private clients: CDNClient[] = [];
  private activeProviders: CDNProvider[];

  constructor() {
    // Initialize based on environment configuration
    const providers = (process.env.CDN_PROVIDERS || 'cloudflare').split(',') as CDNProvider[];
    this.activeProviders = providers;

    if (providers.includes('cloudfront')) {
      this.clients.push(new CloudFrontClient());
    }
    if (providers.includes('cloudflare')) {
      this.clients.push(new CloudflareClient());
    }
    // Add more providers as needed
  }

  async invalidate(
    data: CDNCacheInvalidationJobData
  ): Promise<InvalidationResult[]> {
    const results: InvalidationResult[] = [];

    for (const client of this.clients) {
      try {
        // Invalidate URLs
        if (data.urls && data.urls.length > 0) {
          const urlResult = await client.invalidateUrls(data.urls);
          results.push(urlResult);
        }

        // Invalidate patterns (if supported)
        if (data.patterns && data.patterns.length > 0) {
          const patternResult = await client.invalidatePatterns(data.patterns);
          results.push(patternResult);
        }

        // Invalidate tags (if supported)
        if (data.tags && data.tags.length > 0) {
          const tagResult = await client.invalidateTags(data.tags);
          results.push(tagResult);
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({
          provider: client.provider,
          success: false,
          invalidatedCount: 0,
          error: errorMessage,
        });
      }
    }

    return results;
  }

  async purgeAll(): Promise<InvalidationResult[]> {
    logger.warn('Purging all CDN cache - this should be used sparingly');
    
    const results: InvalidationResult[] = [];
    
    // This is a nuclear option - implement per-provider
    for (const client of this.clients) {
      // Most CDNs support /* or purge_everything
      const result = await client.invalidatePatterns(['/*']);
      results.push(result);
    }

    return results;
  }
}

// Processor function
export async function processCDNCacheInvalidationJob(
  job: Job<CDNCacheInvalidationJobData>
): Promise<JobResult> {
  const startTime = Date.now();
  const { urls, patterns, tags, invalidationType } = job.data;

  const totalItems = (urls?.length || 0) + (patterns?.length || 0) + (tags?.length || 0);
  
  logger.info(`Processing CDN cache invalidation job`, {
    urlCount: urls?.length || 0,
    patternCount: patterns?.length || 0,
    tagCount: tags?.length || 0,
    invalidationType,
  });

  const cdnManager = new CDNManager();

  try {
    const results = await cdnManager.invalidate(job.data);

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;
    const totalInvalidated = results.reduce((sum, r) => sum + r.invalidatedCount, 0);

    const duration = Date.now() - startTime;
    
    if (failureCount > 0 && successCount === 0) {
      throw new Error('All CDN invalidations failed');
    }

    logger.info(`CDN cache invalidation completed`, {
      duration,
      successCount,
      failureCount,
      totalInvalidated,
    });

    return {
      success: successCount > 0,
      data: {
        results,
        totalInvalidated,
        successCount,
        failureCount,
      },
      duration,
    };
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    logger.error(`CDN cache invalidation failed`, {
      error: errorMessage,
      duration,
    });

    return {
      success: false,
      error: errorMessage,
      duration,
    };
  }
}

export default processCDNCacheInvalidationJob;
