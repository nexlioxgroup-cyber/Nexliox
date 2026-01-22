import { LikeRepository } from '../../src/domain/repositories/LikeRepository';
import { PostgreSQLLikeRepository } from '../../src/infrastructure/repositories/PostgreSQLLikeRepository';
import { Like } from '../../src/domain/models/Like';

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

describe('LikeRepository', () => {
  let likeRepository: LikeRepository;

  beforeEach(() => {
    likeRepository = new PostgreSQLLikeRepository(mockDbPool);
    mockQuery.mockClear();
  });

  describe('create', () => {
    it('should create a like in the database', async () => {
      const likeData = {
        userId: 'user-1',
        targetId: 'post-1',
        targetType: 'post' as 'post' | 'comment',
        reactionType: 'like',
      };

      mockQuery.mockResolvedValue({
        rows: [{
          id: 'like-1',
          user_id: 'user-1',
          target_id: 'post-1',
          target_type: 'post',
          reaction_type: 'like',
          created_at: new Date(),
        }],
      });

      const like = await likeRepository.create(likeData);

      expect(like).toBeDefined();
      expect(like.userId).toBe('user-1');
      expect(like.targetId).toBe('post-1');
      expect(like.targetType).toBe('post');
      expect(like.reactionType).toBe('like');
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByUserIdAndTarget', () => {
    it('should retrieve a like by user ID and target', async () => {
      const userId = 'user-1';
      const targetId = 'post-1';
      const targetType = 'post';
      
      mockQuery.mockResolvedValue({
        rows: [{
          id: 'like-1',
          user_id: userId,
          target_id: targetId,
          target_type: targetType,
          reaction_type: 'like',
          created_at: new Date(),
        }],
      });

      const like = await likeRepository.findByUserIdAndTarget(userId, targetId, targetType);

      expect(like).toBeDefined();
      expect(like?.userId).toBe(userId);
      expect(like?.targetId).toBe(targetId);
      expect(like?.targetType).toBe(targetType);
      expect(mockQuery).toHaveBeenCalled();
    });

    it('should return null when like is not found', async () => {
      const userId = 'user-1';
      const targetId = 'non-existent-post';
      const targetType = 'post';
      
      mockQuery.mockResolvedValue({
        rows: [],
      });

      const like = await likeRepository.findByUserIdAndTarget(userId, targetId, targetType);

      expect(like).toBeNull();
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findByTarget', () => {
    it('should retrieve all likes for a target', async () => {
      const targetId = 'post-1';
      const targetType = 'post';
      
      mockQuery.mockResolvedValue({
        rows: [
          {
            id: 'like-1',
            user_id: 'user-1',
            target_id: targetId,
            target_type: targetType,
            reaction_type: 'like',
            created_at: new Date(),
          },
          {
            id: 'like-2',
            user_id: 'user-2',
            target_id: targetId,
            target_type: targetType,
            reaction_type: 'love',
            created_at: new Date(),
          }
        ],
      });

      const likes = await likeRepository.findByTarget(targetId, targetType);

      expect(likes).toBeDefined();
      expect(likes.length).toBe(2);
      expect(likes[0].targetId).toBe(targetId);
      expect(likes[1].targetId).toBe(targetId);
      expect(likes[0].targetType).toBe(targetType);
      expect(likes[1].targetType).toBe(targetType);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('delete', () => {
    it('should delete a like', async () => {
      const likeId = 'like-1';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await likeRepository.delete(likeId);

      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('deleteByUserAndTarget', () => {
    it('should delete a like by user and target', async () => {
      const userId = 'user-1';
      const targetId = 'post-1';
      const targetType = 'post';
      
      mockQuery.mockResolvedValue({
        rowCount: 1,
      });

      await likeRepository.deleteByUserAndTarget(userId, targetId, targetType);

      expect(mockQuery).toHaveBeenCalled();
    });
  });
});