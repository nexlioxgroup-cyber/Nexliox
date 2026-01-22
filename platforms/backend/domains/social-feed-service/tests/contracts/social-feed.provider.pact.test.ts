/**
 * Social Feed Service - Provider Contract Test
 * 
 * Verifies that the social-feed-service implementation
 * matches the contracts defined by its consumers.
 */

import { Verifier, LogLevel } from '@pact-foundation/pact';
import path from 'path';
import { app } from '../../src/app';
import { prisma } from '../../src/infrastructure/database';
import { redisClient } from '../../src/infrastructure/redis';

// Provider state handlers
const stateHandlers = {
  'user has a personalized feed': async () => {
    // Create test user and posts
    const userId = '123e4567-e89b-12d3-a456-426614174001';
    
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        username: 'johndoe',
        displayName: 'John Doe',
        email: 'john@example.com',
        avatarUrl: 'https://cdn.nexliox.com/avatars/john.jpg',
      },
    });

    await prisma.post.create({
      data: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        content: 'This is a sample post content',
        authorId: userId,
        visibility: 'public',
        likeCount: 42,
        commentCount: 5,
        shareCount: 3,
        viewCount: 150,
      },
    });

    // Cache feed
    await redisClient.set(`feed:${userId}`, JSON.stringify([
      '123e4567-e89b-12d3-a456-426614174000',
    ]));
  },

  'authenticated user can create posts': async () => {
    const userId = '123e4567-e89b-12d3-a456-426614174002';
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        username: 'testuser',
        displayName: 'Test User',
        email: 'test@example.com',
      },
    });
  },

  'authenticated user': async () => {
    // Same as above
    const userId = '123e4567-e89b-12d3-a456-426614174002';
    await prisma.user.upsert({
      where: { id: userId },
      update: {},
      create: {
        id: userId,
        username: 'testuser',
        displayName: 'Test User',
        email: 'test@example.com',
      },
    });
  },

  'a post exists that user has not liked': async () => {
    const postId = '123e4567-e89b-12d3-a456-426614174000';
    const authorId = '123e4567-e89b-12d3-a456-426614174001';

    await prisma.user.upsert({
      where: { id: authorId },
      update: {},
      create: {
        id: authorId,
        username: 'postauthor',
        displayName: 'Post Author',
        email: 'author@example.com',
      },
    });

    await prisma.post.upsert({
      where: { id: postId },
      update: { likeCount: 42 },
      create: {
        id: postId,
        content: 'Test post content',
        authorId,
        visibility: 'public',
        likeCount: 42,
      },
    });

    // Ensure no like exists
    await prisma.like.deleteMany({
      where: { postId },
    });
  },

  'a post exists that user has liked': async () => {
    const postId = '123e4567-e89b-12d3-a456-426614174000';
    const authorId = '123e4567-e89b-12d3-a456-426614174001';
    const userId = '123e4567-e89b-12d3-a456-426614174002';

    await prisma.post.upsert({
      where: { id: postId },
      update: { likeCount: 43 },
      create: {
        id: postId,
        content: 'Test post content',
        authorId,
        visibility: 'public',
        likeCount: 43,
      },
    });

    // Create like
    await prisma.like.upsert({
      where: { userId_postId: { userId, postId } },
      update: {},
      create: { userId, postId },
    });
  },

  'a post exists': async () => {
    const postId = '123e4567-e89b-12d3-a456-426614174000';
    const authorId = '123e4567-e89b-12d3-a456-426614174001';

    await prisma.post.upsert({
      where: { id: postId },
      update: {},
      create: {
        id: postId,
        content: 'Post content here',
        authorId,
        visibility: 'public',
      },
    });
  },

  'a post with id 123e4567-e89b-12d3-a456-426614174000 exists': async () => {
    const postId = '123e4567-e89b-12d3-a456-426614174000';
    const authorId = '123e4567-e89b-12d3-a456-426614174001';

    await prisma.user.upsert({
      where: { id: authorId },
      update: {},
      create: {
        id: authorId,
        username: 'author',
        displayName: 'Author Name',
        email: 'author@example.com',
      },
    });

    await prisma.post.upsert({
      where: { id: postId },
      update: {},
      create: {
        id: postId,
        content: 'Post content here',
        authorId,
        visibility: 'public',
        likeCount: 42,
        commentCount: 5,
        shareCount: 3,
      },
    });

    await prisma.comment.create({
      data: {
        id: '223e4567-e89b-12d3-a456-426614174010',
        postId,
        authorId,
        content: 'Nice!',
      },
    });
  },

  'no post with this id exists': async () => {
    await prisma.post.deleteMany({
      where: { id: '000e0000-e00b-00d0-a000-000000000000' },
    });
  },
};

describe('Social Feed Service Provider Contract Verification', () => {
  let server: any;
  const port = 8083;

  beforeAll(async () => {
    server = app.listen(port);
    console.log(`Social Feed service started on port ${port}`);
  });

  afterAll(async () => {
    await server.close();
    await prisma.$disconnect();
    await redisClient.quit();
  });

  it('should honor contracts from all consumers', async () => {
    const verifier = new Verifier({
      provider: 'social-feed-service',
      providerBaseUrl: `http://localhost:${port}`,
      
      pactUrls: [
        path.resolve(__dirname, '../../../pacts/frontend-web-social-feed-service.json'),
        path.resolve(__dirname, '../../../pacts/frontend-mobile-social-feed-service.json'),
        path.resolve(__dirname, '../../../pacts/notification-service-social-feed-service.json'),
      ],
      
      logLevel: 'warn' as LogLevel,
      stateHandlers,

      requestFilter: (req: any) => {
        if (!req.headers['x-request-id']) {
          req.headers['x-request-id'] = `pact-${Date.now()}`;
        }
        return req;
      },

      beforeEach: async () => {
        // Clear test data
        await prisma.comment.deleteMany({});
        await prisma.like.deleteMany({});
        await prisma.post.deleteMany({});
      },
    });

    await verifier.verifyProvider();
  });

  describe('Frontend Web Consumer', () => {
    it('should verify contracts', async () => {
      const verifier = new Verifier({
        provider: 'social-feed-service',
        providerBaseUrl: `http://localhost:${port}`,
        pactUrls: [
          path.resolve(__dirname, '../../../pacts/frontend-web-social-feed-service.json'),
        ],
        logLevel: 'warn' as LogLevel,
        stateHandlers,
      });

      await verifier.verifyProvider();
    });
  });

  describe('Notification Service Consumer', () => {
    it('should verify contracts', async () => {
      const verifier = new Verifier({
        provider: 'social-feed-service',
        providerBaseUrl: `http://localhost:${port}`,
        pactUrls: [
          path.resolve(__dirname, '../../../pacts/notification-service-social-feed-service.json'),
        ],
        logLevel: 'warn' as LogLevel,
        stateHandlers,
      });

      await verifier.verifyProvider();
    });
  });
});
