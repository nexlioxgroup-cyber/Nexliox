/**
 * Search Discovery Service - Provider Contract Test
 * 
 * Verifies that the search-discovery-service implementation
 * matches the contracts defined by its consumers.
 */

import { Verifier, LogLevel } from '@pact-foundation/pact';
import path from 'path';
import { app } from '../../src/app';
import { elasticsearchClient } from '../../src/infrastructure/elasticsearch';

// Provider state handlers
const stateHandlers = {
  'content with keyword typescript exists': async () => {
    // Index test content
    await elasticsearchClient.index({
      index: 'content',
      id: '123e4567-e89b-12d3-a456-426614174000',
      body: {
        type: 'post',
        title: 'Introduction to TypeScript',
        content: 'TypeScript is a typed superset of JavaScript that compiles to plain JavaScript.',
        authorId: '223e4567-e89b-12d3-a456-426614174001',
        authorUsername: 'devuser',
        tags: ['typescript', 'javascript', 'programming'],
        createdAt: '2024-01-15T10:30:00.000Z',
      },
    });
    await elasticsearchClient.indices.refresh({ index: 'content' });
  },

  'no content matching query': async () => {
    // Clear test index
    await elasticsearchClient.deleteByQuery({
      index: 'content',
      body: {
        query: { match_all: {} },
      },
    });
    await elasticsearchClient.indices.refresh({ index: 'content' });
  },

  'users with username containing john exist': async () => {
    await elasticsearchClient.index({
      index: 'users',
      id: '123e4567-e89b-12d3-a456-426614174010',
      body: {
        username: 'johndev',
        displayName: 'John Developer',
        bio: 'Full-stack developer',
        verified: true,
        followerCount: 1234,
        avatarUrl: 'https://cdn.nexliox.com/avatars/john.jpg',
      },
    });
    await elasticsearchClient.indices.refresh({ index: 'users' });
  },

  'hashtags with prefix react exist': async () => {
    await elasticsearchClient.index({
      index: 'hashtags',
      id: 'reactjs',
      body: {
        tag: 'reactjs',
        postCount: 15420,
        trending: true,
        trendingRank: 3,
      },
    });
    await elasticsearchClient.indices.refresh({ index: 'hashtags' });
  },

  'search index is populated': async () => {
    // Seed autocomplete suggestions
    await elasticsearchClient.index({
      index: 'suggestions',
      id: 'typescript',
      body: {
        text: 'typescript',
        type: 'keyword',
        weight: 0.98,
      },
    });
    await elasticsearchClient.indices.refresh({ index: 'suggestions' });
  },

  'indexing is enabled': async () => {
    // Ensure indices exist
    const indices = ['content', 'users', 'hashtags', 'suggestions'];
    for (const index of indices) {
      const exists = await elasticsearchClient.indices.exists({ index });
      if (!exists) {
        await elasticsearchClient.indices.create({ index });
      }
    }
  },
};

describe('Search Discovery Service Provider Contract Verification', () => {
  let server: any;
  const port = 8082;

  beforeAll(async () => {
    // Start the search service
    server = app.listen(port);
    console.log(`Search service started on port ${port}`);
  });

  afterAll(async () => {
    await server.close();
    await elasticsearchClient.close();
  });

  it('should honor contracts from all consumers', async () => {
    const verifier = new Verifier({
      provider: 'search-discovery-service',
      providerBaseUrl: `http://localhost:${port}`,
      
      // Local pacts for development
      pactUrls: [
        path.resolve(__dirname, '../../../pacts/social-feed-service-search-discovery-service.json'),
        path.resolve(__dirname, '../../../pacts/recommendation-engine-search-discovery-service.json'),
      ],
      
      logLevel: 'warn' as LogLevel,
      stateHandlers,

      requestFilter: (req: any) => {
        // Add service token for internal API calls
        if (req.headers['x-service-name']) {
          req.headers['authorization'] = `Bearer ${process.env.SERVICE_TOKEN || 'test-service-token'}`;
        }
        return req;
      },

      beforeEach: async () => {
        // Reset indices before each interaction
        const indices = ['content', 'users', 'hashtags', 'suggestions'];
        for (const index of indices) {
          try {
            await elasticsearchClient.deleteByQuery({
              index,
              body: { query: { match_all: {} } },
              conflicts: 'proceed',
            });
          } catch (e) {
            // Index might not exist, continue
          }
        }
      },
    });

    await verifier.verifyProvider();
  });

  describe('Social Feed Service Consumer', () => {
    it('should verify contracts', async () => {
      const verifier = new Verifier({
        provider: 'search-discovery-service',
        providerBaseUrl: `http://localhost:${port}`,
        pactUrls: [
          path.resolve(__dirname, '../../../pacts/social-feed-service-search-discovery-service.json'),
        ],
        logLevel: 'warn' as LogLevel,
        stateHandlers,
      });

      await verifier.verifyProvider();
    });
  });

  describe('Recommendation Engine Consumer', () => {
    it('should verify contracts', async () => {
      const verifier = new Verifier({
        provider: 'search-discovery-service',
        providerBaseUrl: `http://localhost:${port}`,
        pactUrls: [
          path.resolve(__dirname, '../../../pacts/recommendation-engine-search-discovery-service.json'),
        ],
        logLevel: 'warn' as LogLevel,
        stateHandlers,
      });

      await verifier.verifyProvider();
    });
  });
});
