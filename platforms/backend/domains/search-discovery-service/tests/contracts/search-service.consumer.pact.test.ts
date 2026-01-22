/**
 * Search Discovery Service - Consumer Contract Test
 * 
 * Tests the search-discovery-service API contracts
 * from consumer perspective using Pact.
 */

import { PactV4, MatchersV3, SpecificationVersion } from '@pact-foundation/pact';
import path from 'path';
import { SearchServiceClient } from '../../src/clients/search-service.client';

const { like, regex, eachLike, string, integer, boolean, decimal, uuid } = MatchersV3;

describe('Search Discovery Service Consumer Contract', () => {
  const pact = new PactV4({
    consumer: 'social-feed-service',
    provider: 'search-discovery-service',
    spec: SpecificationVersion.SPECIFICATION_VERSION_V4,
    logLevel: 'warn',
    dir: path.resolve(__dirname, '../../../pacts'),
  });

  describe('Content Search', () => {
    it('should search content with query', async () => {
      await pact
        .addInteraction()
        .given('content with keyword typescript exists')
        .uponReceiving('a request to search content')
        .withRequest('GET', '/api/v1/search/content', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .query({
              q: 'typescript',
              type: 'post',
              limit: '20',
              offset: '0',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                results: eachLike({
                  id: uuid(),
                  type: string('post'),
                  title: string('Introduction to TypeScript'),
                  snippet: string('TypeScript is a typed superset of JavaScript...'),
                  score: decimal(0.95),
                  authorId: uuid(),
                  authorUsername: string('devuser'),
                  createdAt: string('2024-01-15T10:30:00.000Z'),
                  highlights: eachLike({
                    field: string('content'),
                    fragments: eachLike(string('<em>TypeScript</em> is great')),
                  }),
                }),
                pagination: {
                  total: integer(42),
                  limit: integer(20),
                  offset: integer(0),
                  hasMore: boolean(true),
                },
                facets: {
                  type: eachLike({
                    value: string('post'),
                    count: integer(30),
                  }),
                  author: eachLike({
                    value: string('devuser'),
                    count: integer(10),
                  }),
                },
                queryTime: integer(45),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SearchServiceClient(mockServer.url);
          const result = await client.searchContent('typescript', {
            type: 'post',
            page: 1,
            pageSize: 20,
          });

          expect(result.success).toBe(true);
          expect(result.data.results.length).toBeGreaterThan(0);
          expect(result.data.total).toBeDefined();
        });
    });

    it('should return empty results for no matches', async () => {
      await pact
        .addInteraction()
        .given('no content matching query')
        .uponReceiving('a request to search with no matching content')
        .withRequest('GET', '/api/v1/search/content', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .query({
              q: 'xyznonexistent123',
              limit: '20',
              offset: '0',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                results: [],
                pagination: {
                  total: integer(0),
                  limit: integer(20),
                  offset: integer(0),
                  hasMore: boolean(false),
                },
                suggestions: eachLike(string('Did you mean: xyz?')),
                queryTime: integer(12),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SearchServiceClient(mockServer.url);
          const result = await client.searchContent('xyznonexistent123', {
            page: 1,
            pageSize: 20,
          });

          expect(result.success).toBe(true);
          expect(result.data.results).toHaveLength(0);
          expect(result.data.total).toBe(0);
        });
    });
  });

  describe('User Search', () => {
    it('should search users by username or display name', async () => {
      await pact
        .addInteraction()
        .given('users with username containing john exist')
        .uponReceiving('a request to search users')
        .withRequest('GET', '/api/v1/search/users', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .query({
              q: 'john',
              limit: '10',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                users: eachLike({
                  id: uuid(),
                  username: string('johndev'),
                  displayName: string('John Developer'),
                  avatarUrl: string('https://cdn.nexliox.com/avatars/john.jpg'),
                  bio: string('Full-stack developer'),
                  verified: boolean(true),
                  followerCount: integer(1234),
                  isFollowing: boolean(false),
                }),
                pagination: {
                  total: integer(5),
                  limit: integer(10),
                  hasMore: boolean(false),
                },
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SearchServiceClient(mockServer.url);
          const result = await client.searchUsers('john', {
            page: 1,
            pageSize: 10,
          });

          expect(result.success).toBe(true);
          expect(result.data.results.length).toBeGreaterThan(0);
        });
    });
  });

  describe('Hashtag Search', () => {
    it('should search and get trending hashtags', async () => {
      await pact
        .addInteraction()
        .given('hashtags with prefix react exist')
        .uponReceiving('a request to search hashtags')
        .withRequest('GET', '/api/v1/search/hashtags', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .query({
              q: 'react',
              limit: '10',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                hashtags: eachLike({
                  tag: string('reactjs'),
                  postCount: integer(15420),
                  trending: boolean(true),
                  trendingRank: integer(3),
                }),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SearchServiceClient(mockServer.url);
          const result = await client.getTrendingHashtags(10);

          expect(result.success).toBe(true);
          expect(result.data.hashtags.length).toBeGreaterThan(0);
        });
    });
  });

  describe('Autocomplete', () => {
    it('should provide search suggestions', async () => {
      await pact
        .addInteraction()
        .given('search index is populated')
        .uponReceiving('a request for search autocomplete')
        .withRequest('GET', '/api/v1/search/autocomplete', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .query({
              q: 'typ',
              limit: '5',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                suggestions: eachLike({
                  text: string('typescript'),
                  type: string('keyword'),
                  score: decimal(0.98),
                }),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SearchServiceClient(mockServer.url);
          const result = await client.getAutocomplete('typ');

          expect(result.success).toBe(true);
          expect(result.data.suggestions.length).toBeGreaterThan(0);
        });
    });
  });

  describe('Index Management', () => {
    it('should index new content', async () => {
      await pact
        .addInteraction()
        .given('indexing is enabled')
        .uponReceiving('a request to index new content')
        .withRequest('POST', '/api/v1/search/index', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.service'),
              'X-Service-Name': string('social-feed-service'),
            })
            .jsonBody({
              id: uuid('123e4567-e89b-12d3-a456-426614174000'),
              type: string('post'),
              title: string('Learning TypeScript'),
              body: string('Learning TypeScript for beginners'),
              metadata: {
                authorId: uuid('223e4567-e89b-12d3-a456-426614174001'),
              },
            });
        })
        .willRespondWith(202, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              message: string('Content queued for indexing'),
              jobId: uuid(),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SearchServiceClient(mockServer.url);
          const result = await client.indexContent({
            id: '123e4567-e89b-12d3-a456-426614174000',
            type: 'post',
            title: 'Learning TypeScript',
            body: 'Learning TypeScript for beginners',
            metadata: {
              authorId: '223e4567-e89b-12d3-a456-426614174001',
            },
          });

          expect(result.success).toBe(true);
          expect(result.data.indexed).toBeDefined();
        });
    });
  });
});
