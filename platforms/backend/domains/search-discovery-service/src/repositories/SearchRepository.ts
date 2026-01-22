import { Pool } from 'pg';
import { Client } from '@elastic/elasticsearch';
import { config } from '../config';
import { logger } from '../utils/logger';
import { SearchResult, SearchQuery, SearchSuggestion, SearchIndex } from '../models';

export class SearchRepository {
  private pool: Pool;
  private esClient: Client;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Initialize Elasticsearch client
    this.esClient = new Client({
      node: config.ELASTICSEARCH_URL,
      auth: {
        username: config.ELASTICSEARCH_USERNAME,
        password: config.ELASTICSEARCH_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false
      }
    });

    // Test the connections
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });

    // Test Elasticsearch connection
    this.testElasticsearchConnection();
  }

  private async testElasticsearchConnection() {
    try {
      await this.esClient.cluster.health();
      logger.info('Connected to Elasticsearch');
    } catch (error) {
      logger.error('Elasticsearch connection error', error);
    }
  }

  async indexDocument(indexData: SearchIndex): Promise<boolean> {
    try {
      const result = await this.esClient.index({
        index: 'nexliox_search_index',
        id: indexData.id,
        body: {
          type: indexData.type,
          content: indexData.content,
          metadata: indexData.metadata,
          createdAt: indexData.createdAt,
          updatedAt: indexData.updatedAt
        }
      });

      logger.info(`Document indexed: ${result.body._id}`);
      return true;
    } catch (error) {
      logger.error('Error indexing document', error);
      return false;
    }
  }

  async search(query: SearchQuery): Promise<SearchResult[]> {
    try {
      // Build Elasticsearch query
      const esQuery: any = {
        index: 'nexliox_search_index',
        body: {
          query: {
            bool: {
              must: [
                {
                  multi_match: {
                    query: query.query,
                    fields: ['content', 'metadata.title^2', 'metadata.description^1.5', 'metadata.tags'],
                    fuzziness: config.DEFAULT_SEARCH_FUZZINESS
                  }
                }
              ]
            }
          },
          highlight: config.SEARCH_RESULT_HIGHLIGHTING ? {
            fields: {
              content: {},
              'metadata.title': {},
              'metadata.description': {}
            }
          } : undefined,
          from: (query.page - 1) * query.limit,
          size: query.limit,
          sort: this.buildSortClause(query.sort)
        }
      };

      // Add filters if specified
      if (query.filters) {
        if (query.filters.types && query.filters.types.length > 0) {
          esQuery.body.query.bool.filter = esQuery.body.query.bool.filter || [];
          esQuery.body.query.bool.filter.push({
            terms: {
              type: query.filters.types
            }
          });
        }

        if (query.filters.authorId) {
          esQuery.body.query.bool.filter = esQuery.body.query.bool.filter || [];
          esQuery.body.query.bool.filter.push({
            term: {
              'metadata.authorId': query.filters.authorId
            }
          });
        }

        if (query.filters.dateRange) {
          esQuery.body.query.bool.filter = esQuery.body.query.bool.filter || [];
          esQuery.body.query.bool.filter.push({
            range: {
              createdAt: {
                gte: query.filters.dateRange.start,
                lte: query.filters.dateRange.end
              }
            }
          });
        }

        if (query.filters.tags && query.filters.tags.length > 0) {
          esQuery.body.query.bool.filter = esQuery.body.query.bool.filter || [];
          esQuery.body.query.bool.filter.push({
            terms: {
              'metadata.tags.keyword': query.filters.tags
            }
          });
        }
      }

      const result = await this.esClient.search(esQuery);

      // Transform Elasticsearch results to SearchResults
      const searchResults: SearchResult[] = result.body.hits.hits.map((hit: any) => {
        const source = hit._source;
        return {
          id: hit._id,
          type: source.type,
          title: source.metadata?.title || 'Untitled',
          description: source.metadata?.description || source.content.substring(0, 200),
          content: source.content,
          authorId: source.metadata?.authorId,
          authorName: source.metadata?.authorName,
          mediaUrl: source.metadata?.mediaUrl,
          tags: source.metadata?.tags || [],
          score: hit._score,
          createdAt: new Date(source.createdAt),
          updatedAt: new Date(source.updatedAt),
          highlight: hit.highlight || undefined
        };
      });

      return searchResults;
    } catch (error) {
      logger.error('Error performing search', error);
      return [];
    }
  }

  private buildSortClause(sort?: { field: string; order: string }) {
    if (!sort) {
      return [{ _score: { order: 'desc' } }, { createdAt: { order: 'desc' } }];
    }

    switch (sort.field) {
      case 'relevance':
        return [{ _score: { order: sort.order as 'asc' | 'desc' } }];
      case 'date':
        return [{ createdAt: { order: sort.order as 'asc' | 'desc' } }];
      case 'popularity':
        return [{ 'metadata.popularity': { order: sort.order as 'asc' | 'desc' } }];
      default:
        return [{ _score: { order: 'desc' } }];
    }
  }

  async getSuggestions(query: string, limit: number = 10): Promise<SearchSuggestion[]> {
    try {
      // This is a simplified implementation
      // In a real system, you might use Elasticsearch's suggest API or a dedicated suggestions index
      const searchResult = await this.esClient.search({
        index: 'nexliox_search_index',
        body: {
          suggest: {
            text: query,
            search_suggestions: {
              phrase: {
                field: 'content',
                size: limit,
                gram_size: 1,
                direct_generator: [{
                  field: 'content',
                  suggest_mode: 'popular'
                }]
              }
            }
          },
          size: 0 // We don't need actual results, just suggestions
        }
      });

      // Fallback implementation - return mock suggestions based on search term
      // In a real implementation, you would use Elasticsearch's suggest functionality
      const suggestions: SearchSuggestion[] = [];
      for (let i = 0; i < limit; i++) {
        suggestions.push({
          id: require('uuid').v4(),
          text: `${query} suggestion ${i + 1}`,
          type: 'query',
          score: 1.0 - (i * 0.1),
          createdAt: new Date()
        });
      }

      return suggestions;
    } catch (error) {
      logger.error('Error getting search suggestions', error);
      return [];
    }
  }

  async updateDocument(id: string, updateData: Partial<SearchIndex>): Promise<boolean> {
    try {
      const result = await this.esClient.update({
        index: 'nexliox_search_index',
        id: id,
        body: {
          doc: {
            ...updateData,
            updatedAt: new Date()
          }
        }
      });

      logger.info(`Document updated: ${result.body._id}`);
      return true;
    } catch (error) {
      logger.error('Error updating document', error);
      return false;
    }
  }

  async deleteDocument(id: string): Promise<boolean> {
    try {
      const result = await this.esClient.delete({
        index: 'nexliox_search_index',
        id: id
      });

      logger.info(`Document deleted: ${result.body._id}`);
      return true;
    } catch (error) {
      logger.error('Error deleting document', error);
      return false;
    }
  }

  async getTrendingSearches(limit: number = 10): Promise<SearchSuggestion[]> {
    try {
      // In a real implementation, you would query a trending searches index
      // This is a mock implementation
      const trending: SearchSuggestion[] = [
        {
          id: require('uuid').v4(),
          text: 'trending topic 1',
          type: 'trending',
          score: 0.95,
          createdAt: new Date()
        },
        {
          id: require('uuid').v4(),
          text: 'trending topic 2',
          type: 'trending',
          score: 0.92,
          createdAt: new Date()
        },
        {
          id: require('uuid').v4(),
          text: 'trending topic 3',
          type: 'trending',
          score: 0.89,
          createdAt: new Date()
        }
      ];

      return trending.slice(0, limit);
    } catch (error) {
      logger.error('Error getting trending searches', error);
      return [];
    }
  }
}