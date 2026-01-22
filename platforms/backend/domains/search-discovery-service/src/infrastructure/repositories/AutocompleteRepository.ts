import { createClient } from 'redis';
import { AutocompleteSuggestion } from '@domain/models/AutocompleteSuggestion';
import { getConfig } from '@bootstrap/config';

export class AutocompleteRepository {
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

  async create(suggestion: AutocompleteSuggestion): Promise<AutocompleteSuggestion> {
    try {
      // Store in sorted set with score
      await this.redis.zadd(
        `autocomplete:${suggestion.queryText.toLowerCase()}:${suggestion.type}`,
        suggestion.score,
        suggestion.queryText
      );
      
      // Also store the full object for retrieval
      await this.redis.hset(
        'autocomplete_suggestions',
        suggestion.id,
        JSON.stringify(suggestion)
      );
      
      return suggestion;
    } catch (error) {
      throw new Error(`Failed to create autocomplete suggestion: ${error}`);
    }
  }

  async findById(id: string): Promise<AutocompleteSuggestion | null> {
    try {
      const data = await this.redis.hget('autocomplete_suggestions', id);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      return null;
    }
  }

  async findSuggestions(prefix: string, type: string, limit: number = 10): Promise<AutocompleteSuggestion[]> {
    try {
      // Get suggestions matching the prefix
      const suggestions = await this.redis.zrevrange(
        `autocomplete:${prefix.toLowerCase()}:${type}`,
        0,
        limit - 1,
        'WITHSCORES'
      );
      
      // Transform results
      const results: AutocompleteSuggestion[] = [];
      for (let i = 0; i < suggestions.length; i += 2) {
        const queryText = suggestions[i];
        const score = parseFloat(suggestions[i + 1]);
        
        // Create a temporary suggestion object
        results.push({
          id: `ac_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          queryText,
          type,
          score,
          usageCount: Math.round(score), // Approximate usage count
          lastUsedAt: new Date(),
          createdAt: new Date(),
        });
      }
      
      return results;
    } catch (error) {
      throw new Error(`Failed to find autocomplete suggestions: ${error}`);
    }
  }

  async incrementUsage(queryText: string, type: string): Promise<void> {
    try {
      // Get current score
      const currentScore = await this.redis.zscore(
        `autocomplete:${queryText.toLowerCase()}:${type}`,
        queryText
      );
      
      if (currentScore) {
        // Increment score
        const newScore = parseFloat(currentScore) + 1;
        await this.redis.zadd(
          `autocomplete:${queryText.toLowerCase()}:${type}`,
          newScore,
          queryText
        );
      }
    } catch (error) {
      throw new Error(`Failed to increment usage: ${error}`);
    }
  }
}