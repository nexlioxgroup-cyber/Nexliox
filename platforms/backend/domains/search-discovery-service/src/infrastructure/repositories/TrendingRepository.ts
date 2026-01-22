import { Client } from '@elastic/elasticsearch';
import { TrendingTopic } from '@domain/models/TrendingTopic';
import { getConfig } from '@bootstrap/config';

export class TrendingRepository {
  private elasticsearch: Client;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
  }

  async create(topic: TrendingTopic): Promise<TrendingTopic> {
    try {
      await this.elasticsearch.index({
        index: 'trending_topics',
        id: topic.id,
        body: topic,
      });
      
      return topic;
    } catch (error) {
      throw new Error(`Failed to create trending topic: ${error}`);
    }
  }

  async update(id: string, topic: TrendingTopic): Promise<TrendingTopic | null> {
    try {
      await this.elasticsearch.update({
        index: 'trending_topics',
        id,
        body: {
          doc: topic,
        },
      });
      
      return topic;
    } catch (error) {
      throw new Error(`Failed to update trending topic: ${error}`);
    }
  }

  async findById(id: string): Promise<TrendingTopic | null> {
    try {
      const response = await this.elasticsearch.get({
        index: 'trending_topics',
        id,
      });
      
      return response._source as TrendingTopic;
    } catch (error) {
      return null;
    }
  }

  async findTrendingTopics(scope: 'global' | 'region', region?: string, limit: number = 10): Promise<TrendingTopic[]> {
    try {
      const query: any = {
        bool: {
          filter: [
            {
              term: {
                scope,
              },
            },
          ],
        },
      };
      
      if (scope === 'region' && region) {
        query.bool.filter.push({
          term: {
            region,
          },
        });
      }
      
      const response = await this.elasticsearch.search({
        index: 'trending_topics',
        body: {
          query,
          sort: [
            {
              score: {
                order: 'desc',
              },
            },
          ],
          size: limit,
        },
      });
      
      return response.hits.hits.map(hit => hit._source as TrendingTopic);
    } catch (error) {
      throw new Error(`Failed to find trending topics: ${error}`);
    }
  }

  async deleteExpiredTopics(): Promise<number> {
    try {
      // Delete topics older than 24 hours
      const response = await this.elasticsearch.deleteByQuery({
        index: 'trending_topics',
        body: {
          query: {
            range: {
              updatedAt: {
                lt: 'now-24h',
              },
            },
          },
        },
      });
      
      return response.deleted || 0;
    } catch (error) {
      throw new Error(`Failed to delete expired topics: ${error}`);
    }
  }
}