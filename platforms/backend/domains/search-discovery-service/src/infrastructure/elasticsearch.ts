/**
 * Search Discovery Service - Elasticsearch Infrastructure
 */

import { Client } from '@elastic/elasticsearch';

let elasticsearchClient: Client | null = null;

export function getElasticsearchClient(): Client {
  if (!elasticsearchClient) {
    elasticsearchClient = new Client({
      node: process.env.ELASTICSEARCH_URL || 'http://localhost:9200',
      auth: process.env.ELASTICSEARCH_PASSWORD ? {
        username: process.env.ELASTICSEARCH_USERNAME || 'elastic',
        password: process.env.ELASTICSEARCH_PASSWORD,
      } : undefined,
    });
  }
  return elasticsearchClient;
}

export async function disconnectElasticsearch(): Promise<void> {
  if (elasticsearchClient) {
    await elasticsearchClient.close();
    elasticsearchClient = null;
  }
}

export { elasticsearchClient };
