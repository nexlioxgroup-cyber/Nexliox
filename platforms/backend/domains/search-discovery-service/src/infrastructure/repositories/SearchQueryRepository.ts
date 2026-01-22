import { Client } from '@elastic/elasticsearch';
import { SearchQuery } from '@domain/models/SearchQuery';
import { getConfig } from '@bootstrap/config';

export class SearchQueryRepository {
  private elasticsearch: Client;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
  }

  async create(query: SearchQuery): Promise<SearchQuery> {
    try {
      await this.elasticsearch.index({
        index: 'search_queries',
        id: query.id,
        body: query,
      });
      
      return query;
    } catch (error) {
      throw new Error(`Failed to create search query: ${error}`);
    }
  }

  async findById(id: string): Promise<SearchQuery | null> {
    try {
      const response = await this.elasticsearch.get({
        index: 'search_queries',
        id,
      });
      
      return response._source as SearchQuery;
    } catch (error) {
      return null;
    }
  }

  async findRecentQueries(userId: string, limit: number = 10): Promise<SearchQuery[]> {
    try {
      const response = await this.elasticsearch.search({
        index: 'search_queries',
        body: {
          query: {
            term: {
              userId,
            },
          },
          sort: [
            {
              timestamp: {
                order: 'desc',
              },
            },
          ],
          size: limit,
        },
      });
      
      return response.hits.hits.map(hit => hit._source as SearchQuery);
    } catch (error) {
      throw new Error(`Failed to find recent queries: ${error}`);
    }
  }
}