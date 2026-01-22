import { Client } from '@elastic/elasticsearch';
import { SearchIndex } from '@domain/models/SearchIndex';
import { getConfig } from '@bootstrap/config';

export class SearchIndexRepository {
  private elasticsearch: Client;

  constructor() {
    const config = getConfig();
    this.elasticsearch = new Client({
      node: `http://${config.elasticsearchHost}:${config.elasticsearchPort}`,
    });
  }

  async create(index: SearchIndex): Promise<SearchIndex> {
    try {
      await this.elasticsearch.index({
        index: this.getIndexName(index.type),
        id: index.id,
        body: index,
      });
      
      return index;
    } catch (error) {
      throw new Error(`Failed to create search index: ${error}`);
    }
  }

  async update(id: string, index: SearchIndex): Promise<SearchIndex | null> {
    try {
      await this.elasticsearch.update({
        index: this.getIndexName(index.type),
        id,
        body: {
          doc: index,
        },
      });
      
      return index;
    } catch (error) {
      throw new Error(`Failed to update search index: ${error}`);
    }
  }

  async findById(id: string, type: string): Promise<SearchIndex | null> {
    try {
      const response = await this.elasticsearch.get({
        index: this.getIndexName(type),
        id,
      });
      
      return response._source as SearchIndex;
    } catch (error) {
      return null;
    }
  }

  async delete(id: string, type: string): Promise<boolean> {
    try {
      await this.elasticsearch.delete({
        index: this.getIndexName(type),
        id,
      });
      
      return true;
    } catch (error) {
      return false;
    }
  }

  async findByOwnerId(ownerId: string): Promise<SearchIndex[]> {
    try {
      // Search across all indices for documents with the specified ownerId
      const response = await this.elasticsearch.search({
        index: '_all',
        body: {
          query: {
            term: {
              ownerId: ownerId
            }
          }
        }
      });
      
      return response.hits.hits.map(hit => hit._source as SearchIndex);
    } catch (error) {
      throw new Error(`Failed to find search indices by owner ID: ${error}`);
    }
  }

  async deleteByOwnerId(ownerId: string): Promise<number> {
    try {
      // Delete all documents with the specified ownerId across all indices
      const response = await this.elasticsearch.deleteByQuery({
        index: '_all',
        body: {
          query: {
            term: {
              ownerId: ownerId
            }
          }
        }
      });
      
      return response.deleted || 0;
    } catch (error) {
      throw new Error(`Failed to delete search indices by owner ID: ${error}`);
    }
  }

  async save(index: SearchIndex): Promise<SearchIndex> {
    try {
      await this.elasticsearch.index({
        index: this.getIndexName(index.type),
        id: index.id,
        body: index,
      });
      
      return index;
    } catch (error) {
      throw new Error(`Failed to save search index: ${error}`);
    }
  }

  private getIndexName(type: string): string {
    return `${type}_index`;
  }
}