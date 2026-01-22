import { Pool } from 'pg';
import { StoryRepositoryImpl } from '../../src/infrastructure/repositories/StoryRepositoryImpl';
import { Story, StoryType, StoryVisibility, ModerationStatus, CreatorTier } from '../../src/domain/models';

// Mock the database pool
const mockQuery = jest.fn();
const mockDbPool = {
  query: mockQuery
} as unknown as Pool;

describe('StoryRepositoryImpl - Blocking', () => {
  let storyRepository: StoryRepositoryImpl;

  beforeEach(() => {
    storyRepository = new StoryRepositoryImpl(mockDbPool);
    jest.clearAllMocks();
  });

  describe('blockStory', () => {
    it('should block a story successfully', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      
      mockQuery.mockResolvedValue({ rows: [] });
      
      await storyRepository.blockStory(userId, storyId);
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO blocked_stories'),
        [userId, storyId]
      );
    });

    it('should throw an error if user ID is missing', async () => {
      const storyId = 'story456';
      
      await expect(storyRepository.blockStory('', storyId)).rejects.toThrow('User ID and Story ID are required');
    });

    it('should throw an error if story ID is missing', async () => {
      const userId = 'user123';
      
      await expect(storyRepository.blockStory(userId, '')).rejects.toThrow('User ID and Story ID are required');
    });
  });

  describe('unblockStory', () => {
    it('should unblock a story successfully', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      
      mockQuery.mockResolvedValue({ rows: [] });
      
      await storyRepository.unblockStory(userId, storyId);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'DELETE FROM blocked_stories WHERE user_id = $1 AND story_id = $2',
        [userId, storyId]
      );
    });

    it('should throw an error if user ID is missing', async () => {
      const storyId = 'story456';
      
      await expect(storyRepository.unblockStory('', storyId)).rejects.toThrow('User ID and Story ID are required');
    });

    it('should throw an error if story ID is missing', async () => {
      const userId = 'user123';
      
      await expect(storyRepository.unblockStory(userId, '')).rejects.toThrow('User ID and Story ID are required');
    });
  });

  describe('isStoryBlocked', () => {
    it('should return true if a story is blocked', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      
      mockQuery.mockResolvedValue({ rows: [{ '1': 1 }] });
      
      const result = await storyRepository.isStoryBlocked(userId, storyId);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT 1 FROM blocked_stories WHERE user_id = $1 AND story_id = $2',
        [userId, storyId]
      );
      expect(result).toBe(true);
    });

    it('should return false if a story is not blocked', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      
      mockQuery.mockResolvedValue({ rows: [] });
      
      const result = await storyRepository.isStoryBlocked(userId, storyId);
      
      expect(result).toBe(false);
    });

    it('should throw an error if user ID is missing', async () => {
      const storyId = 'story456';
      
      await expect(storyRepository.isStoryBlocked('', storyId)).rejects.toThrow('User ID and Story ID are required');
    });

    it('should throw an error if story ID is missing', async () => {
      const userId = 'user123';
      
      await expect(storyRepository.isStoryBlocked(userId, '')).rejects.toThrow('User ID and Story ID are required');
    });
  });
});