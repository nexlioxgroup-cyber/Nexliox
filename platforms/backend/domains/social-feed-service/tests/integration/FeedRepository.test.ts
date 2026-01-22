import { FeedRepository } from '../../src/domain/repositories/FeedRepository';
import { PostgreSQLFeedRepository } from '../../src/infrastructure/repositories/PostgreSQLFeedRepository';
import { Feed } from '../../src/domain/models/Feed';

// Mock database client
const mockQuery = jest.fn();
const mockDbClient = {
  query: mockQuery,
  connect: jest.fn(),
  release: jest.fn(),
};

const mockDbPool = {
  query: mockQuery,
} as any;

jest.mock('pg', () => {
  return {
    Pool: jest.fn().mockImplementation(() => {
      return {
        connect: () => Promise.resolve(mockDbClient),
        query: mockQuery,
      };
    }),
  };
});

describe('FeedRepository', () => {
  let feedRepository: FeedRepository;

  beforeEach(() => {
    feedRepository = new PostgreSQLFeedRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a feed in the database', async () => {
      const feedData = {
        userId: 'user-1',
        feedType: 'home' as 'home' | 'user' | 'community' | 'materialized',
        postIds: ['post-1', 'post-2'],
      };

      mockQuery.mockResolvedValue({
        rows: [{
          id: 'feed-1',
          user_id: 'user-1',
          feed_type: 'home',
          post_ids: ['post-1', 'post-2'],
          last_updated: new Date(),
        }],
      });

      const feed = await feedRepository.create(feedData);

      expect(feed).toBeDefined();
      expect(feed.userId).toBe('user-1');
      expect(feed.feedType).toBe('home');
      expect(feed.postIds).toEqual(['post-1', 'post-2']);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUserIdAndType', () => {
    it('should retrieve a feed by user ID and type', async () => {
      const userId = 'user-1';
      const feedType = 'home';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: 'feed-1',
          user_id: userId,
          feed_type: feedType,
          post_ids: ['post-1', 'post-2'],
          last_updated: new Date(),
        }],
      });

      const feed = await feedRepository.findByUserIdAndType(userId, feedType);

      expect(feed).toBeDefined();
      expect(feed?.userId).toBe(userId);
      expect(feed?.feedType).toBe(feedType);
      expect(feed?.postIds).toEqual(['post-1', 'post-2']);
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when feed is not found', async () => {
      const userId = 'user-1';
      const feedType = 'non-existent-feed';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const feed = await feedRepository.findByUserIdAndType(userId, feedType);

      expect(feed).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('should update a feed', async () => {
      const feedId = 'feed-1';
      const updates = {
        postIds: ['post-1', 'post-2', 'post-3'],
      };
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: feedId,
          user_id: 'user-1',
          feed_type: 'home',
          post_ids: ['post-1', 'post-2', 'post-3'],
          last_updated: new Date(),
        }],
      });

      const feed = await feedRepository.update(feedId, updates);

      expect(feed).toBeDefined();
      expect(feed.id).toBe(feedId);
      expect(feed.postIds).toEqual(['post-1', 'post-2', 'post-3']);
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should throw an error when trying to update a non-existent feed', async () => {
      const feedId = 'non-existent-feed';
      const updates = {
        postIds: ['post-1', 'post-2'],
      };
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      await expect(feedRepository.update(feedId, updates))
        .rejects.toThrow('Feed not found');
    });
  });

  describe('updatePostIds', () => {
    it('should update post IDs for a feed', async () => {
      const feedId = 'feed-1';
      const postIds = ['post-1', 'post-2', 'post-3'];
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: feedId,
          user_id: 'user-1',
          feed_type: 'home',
          post_ids: postIds,
          last_updated: new Date(),
        }],
      });

      const feed = await feedRepository.updatePostIds(feedId, postIds);

      expect(feed).toBeDefined();
      expect(feed.id).toBe(feedId);
      expect(feed.postIds).toEqual(postIds);
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should throw an error when trying to update post IDs for a non-existent feed', async () => {
      const feedId = 'non-existent-feed';
      const postIds = ['post-1', 'post-2'];
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      await expect(feedRepository.updatePostIds(feedId, postIds))
        .rejects.toThrow('Feed not found');
    });
  });

  describe('delete', () => {
    it('should delete a feed', async () => {
      const feedId = 'feed-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await feedRepository.delete(feedId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });
});