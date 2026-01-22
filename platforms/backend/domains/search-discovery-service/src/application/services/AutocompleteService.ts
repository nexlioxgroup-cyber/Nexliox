import { createClient } from 'redis';
import { AutocompleteSuggestionEntity } from '@domain/models/AutocompleteSuggestion';
import { getConfig } from '@bootstrap/config';
import { autocompleteHitRate } from '@infrastructure/observability/metrics';

export interface AutocompleteRequest {
  query: string;
  type?: string;
  limit?: number;
}

export interface AutocompleteResult {
  text: string;
  type: string;
  score: number;
}

export class AutocompleteService {
  private redis: any;

  constructor() {
    const config = getConfig();
    this.redis = createClient({
      socket: {
        host: config.redisHost,
        port: config.redisPort,
      },
    });
    
    this.redis.connect().catch(console.error);
  }

  async getSuggestions(request: AutocompleteRequest): Promise<AutocompleteResult[]> {
    try {
      const limit = request.limit || 10;
      const typeFilter = request.type ? `:${request.type}` : '';
      
      // Get all suggestions matching the prefix
      const suggestions = await this.redis.zrevrange(
        `autocomplete:${request.query.toLowerCase()}${typeFilter}`,
        0,
        limit - 1,
        'WITHSCORES'
      );
      
      // Transform results
      const results: AutocompleteResult[] = [];
      for (let i = 0; i < suggestions.length; i += 2) {
        const text = suggestions[i];
        const score = parseFloat(suggestions[i + 1]);
        
        results.push({
          text,
          type: request.type || 'all',
          score,
        });
      }
      
      // Record hit rate metric
      const hitRate = results.length > 0 ? 100 : 0;
      autocompleteHitRate.record(hitRate, {
        query_length: request.query.length,
        content_type: request.type || 'all',
      });
      
      return results;
    } catch (error) {
      // Record hit rate metric for failed requests
      autocompleteHitRate.record(0, {
        query_length: request.query.length,
        content_type: request.type || 'all',
        success: 'false',
      });
      
      throw new Error(`Autocomplete failed: ${error}`);
    }
  }

  async addSuggestion(queryText: string, type: string): Promise<void> {
    try {
      const suggestion = AutocompleteSuggestionEntity.create(queryText, type);
      
      // Add to sorted set with score
      await this.redis.zadd(
        `autocomplete:${queryText.toLowerCase()}:${type}`,
        suggestion.score,
        queryText
      );
      
      // Also add to prefix-based sets for partial matching
      for (let i = 1; i <= queryText.length; i++) {
        const prefix = queryText.toLowerCase().substring(0, i);
        await this.redis.zadd(
          `autocomplete:${prefix}:${type}`,
          suggestion.score,
          queryText
        );
      }
    } catch (error) {
      throw new Error(`Failed to add suggestion: ${error}`);
    }
  }

  async recordQuery(queryText: string, type: string): Promise<void> {
    try {
      // Increment usage count for existing suggestions
      const existingSuggestions = await this.redis.keys(`autocomplete:*${queryText.toLowerCase()}*:${type}`);
      
      let foundExisting = false;
      for (const key of existingSuggestions) {
        const score = await this.redis.zscore(key, queryText);
        if (score) {
          // Create updated suggestion with proper decay algorithm
          const suggestion = AutocompleteSuggestionEntity.create(queryText, type, parseFloat(score));
          suggestion.incrementUsage(); // This will properly apply the decay algorithm
          
          await this.redis.zadd(key, suggestion.score, queryText);
          foundExisting = true;
        }
      }
      
      // Add as new suggestion if it doesn't exist
      if (!foundExisting) {
        await this.addSuggestion(queryText, type);
      }
    } catch (error) {
      throw new Error(`Failed to record query: ${error}`);
    }
  }
}