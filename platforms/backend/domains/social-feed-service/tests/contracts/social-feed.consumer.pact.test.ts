/**
 * Social Feed Service - Consumer Contract Test
 * 
 * Tests the social-feed-service API contracts
 * from consumer perspective using Pact.
 */

import { PactV4, MatchersV3, SpecificationVersion } from '@pact-foundation/pact';
import path from 'path';
import { SocialFeedClient } from '../../src/clients/social-feed.client';

const { like, regex, eachLike, string, integer, boolean, uuid, datetime } = MatchersV3;

describe('Social Feed Service Consumer Contract', () => {
  const pact = new PactV4({
    consumer: 'frontend-web',
    provider: 'social-feed-service',
    spec: SpecificationVersion.SPECIFICATION_VERSION_V4,
    logLevel: 'warn',
    dir: path.resolve(__dirname, '../../../pacts'),
  });

  describe('Get Feed', () => {
    it('should get personalized feed', async () => {
      await pact
        .addInteraction()
        .given('user has a personalized feed')
        .uponReceiving('a request to get personalized feed')
        .withRequest('GET', '/api/v1/feed', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .query({
              limit: '20',
              cursor: '',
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
                posts: eachLike({
                  id: uuid(),
                  type: string('post'),
                  content: string('This is a sample post content'),
                  author: {
                    id: uuid(),
                    username: string('johndoe'),
                    displayName: string('John Doe'),
                    avatarUrl: string('https://cdn.nexliox.com/avatars/john.jpg'),
                    verified: boolean(false),
                  },
                  media: eachLike({
                    id: uuid(),
                    type: string('image'),
                    url: string('https://cdn.nexliox.com/media/image.jpg'),
                    thumbnailUrl: string('https://cdn.nexliox.com/media/image_thumb.jpg'),
                    width: integer(1920),
                    height: integer(1080),
                  }),
                  stats: {
                    likeCount: integer(42),
                    commentCount: integer(5),
                    shareCount: integer(3),
                    viewCount: integer(150),
                  },
                  userInteraction: {
                    liked: boolean(false),
                    bookmarked: boolean(false),
                    shared: boolean(false),
                  },
                  createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
                  updatedAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
                }),
                pagination: {
                  nextCursor: string('eyJpZCI6IjEyMyIsInRzIjoxNzA1MzE0MjAwfQ=='),
                  hasMore: boolean(true),
                },
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          const result = await client.getFeed('user-123', { limit: 20 });

          expect(result.success).toBe(true);
          expect(result.data.posts.length).toBeGreaterThan(0);
          expect(result.data.hasMore).toBeDefined();
        });
    });
  });

  describe('Create Post', () => {
    it('should create a new text post', async () => {
      await pact
        .addInteraction()
        .given('authenticated user can create posts')
        .uponReceiving('a request to create a text post')
        .withRequest('POST', '/api/v1/posts', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .jsonBody({
              content: string('My first post on Nexliox!'),
              visibility: string('public'),
              tags: eachLike(string('firstpost')),
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                id: uuid(),
                content: string('My first post on Nexliox!'),
                visibility: string('public'),
                author: {
                  id: uuid(),
                  username: string('testuser'),
                  displayName: string('Test User'),
                },
                stats: {
                  likeCount: integer(0),
                  commentCount: integer(0),
                  shareCount: integer(0),
                },
                createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          const result = await client.createPost(
            'My first post on Nexliox!',
            []
          );

          expect(result.success).toBe(true);
          expect(result.data.id).toBeDefined();
        });
    });

    it('should reject post with empty content', async () => {
      await pact
        .addInteraction()
        .given('authenticated user')
        .uponReceiving('a request to create a post with empty content')
        .withRequest('POST', '/api/v1/posts', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .jsonBody({
              content: '',
              visibility: string('public'),
            });
        })
        .willRespondWith(400, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(false),
              error: {
                code: string('VALIDATION_ERROR'),
                message: string('Content cannot be empty'),
                field: string('content'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          
          await expect(client.createPost(
            '',
            []
          )).rejects.toThrow('Content cannot be empty');
        });
    });
  });

  describe('Interactions', () => {
    it('should like a post', async () => {
      const postId = '123e4567-e89b-12d3-a456-426614174000';

      await pact
        .addInteraction()
        .given('a post exists that user has not liked')
        .uponReceiving('a request to like a post')
        .withRequest('POST', `/api/v1/posts/${postId}/like`, (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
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
                liked: boolean(true),
                likeCount: integer(43),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          const result = await client.likePost(postId);

          expect(result.success).toBe(true);
          expect(result.data.liked).toBe(true);
        });
    });

    it('should unlike a post', async () => {
      const postId = '123e4567-e89b-12d3-a456-426614174000';

      await pact
        .addInteraction()
        .given('a post exists that user has liked')
        .uponReceiving('a request to unlike a post')
        .withRequest('DELETE', `/api/v1/posts/${postId}/like`, (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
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
                liked: boolean(false),
                likeCount: integer(42),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          const result = await client.unlikePost(postId);

          expect(result.success).toBe(true);
          expect(result.data.liked).toBe(false);
        });
    });

    it('should add a comment', async () => {
      const postId = '123e4567-e89b-12d3-a456-426614174000';

      await pact
        .addInteraction()
        .given('a post exists')
        .uponReceiving('a request to add a comment')
        .withRequest('POST', `/api/v1/posts/${postId}/comments`, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            })
            .jsonBody({
              content: string('Great post!'),
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                id: uuid(),
                postId: uuid(postId),
                content: string('Great post!'),
                author: {
                  id: uuid(),
                  username: string('testuser'),
                  displayName: string('Test User'),
                  avatarUrl: string('https://cdn.nexliox.com/avatars/test.jpg'),
                },
                createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          const result = await client.createComment(postId, 'Great post!');

          expect(result.success).toBe(true);
          expect(result.data.content).toBe('Great post!');
        });
    });
  });

  describe('Get Post Details', () => {
    it('should get post by id', async () => {
      const postId = '123e4567-e89b-12d3-a456-426614174000';

      await pact
        .addInteraction()
        .given('a post with id 123e4567-e89b-12d3-a456-426614174000 exists')
        .uponReceiving('a request to get post details')
        .withRequest('GET', `/api/v1/posts/${postId}`, (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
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
                id: uuid(postId),
                content: string('Post content here'),
                author: like({
                  id: uuid(),
                  username: string('author'),
                  displayName: string('Author Name'),
                }),
                stats: {
                  likeCount: integer(42),
                  commentCount: integer(5),
                  shareCount: integer(3),
                },
                comments: eachLike({
                  id: uuid(),
                  content: string('Nice!'),
                  author: like({
                    id: uuid(),
                    username: string('commenter'),
                  }),
                  createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
                }),
                createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          const result = await client.getPost(postId);

          expect(result.success).toBe(true);
          expect(result.data.id).toBe(postId);
        });
    });

    it('should return 404 for non-existent post', async () => {
      const postId = '000e0000-e00b-00d0-a000-000000000000';

      await pact
        .addInteraction()
        .given('no post with this id exists')
        .uponReceiving('a request to get non-existent post')
        .withRequest('GET', `/api/v1/posts/${postId}`, (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.test'),
            });
        })
        .willRespondWith(404, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(false),
              error: {
                code: string('NOT_FOUND'),
                message: string('Post not found'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new SocialFeedClient(mockServer.url);
          
          await expect(client.getPost(postId)).rejects.toThrow('Post not found');
        });
    });
  });
});
