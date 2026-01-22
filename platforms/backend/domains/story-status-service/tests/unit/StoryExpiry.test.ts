import { StoryServiceImpl } from '../../src/application/services/StoryServiceImpl';
import { Story } from '../../src/domain/models';

// Mock repositories
const mockStoryRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findExpired: jest.fn(),
  deleteExpired: jest.fn()
};

const mockStoryViewRepository = {
  create: jest.fn(),
  findByStoryId: jest.fn(),
  findByViewerId: jest.fn(),
  deleteByStoryId: jest.fn()
};

const mockHighlightRepository = {
  create: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

// Mock creator service
const mockCreatorService = {
  getCreatorTier: jest.fn()
};

// Mock social graph client
const mockSocialGraphClient = {};

describe('Story Expiry', () => {
  let storyService: StoryServiceImpl;

  beforeEach(() => {
    storyService = new StoryServiceImpl(
      mockStoryRepository as any,
      mockStoryViewRepository as any,
      mockHighlightRepository as any,
      mockCreatorService as any,
      mockSocialGraphClient as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('findExpiredStories', () => {
    it('should return expired stories', async () => {
      const now = new Date();
      const expiredStories: Story[] = [
        {
          id: 'story1',
          userId: 'user1',
          mediaRefs: ['media1'],
          type: 'image' as any,
          visibility: 'public' as any,
          moderationStatus: 'approved' as any,
          createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000) // Expired 5 days ago
        },
        {
          id: 'story2',
          userId: 'user2',
          mediaRefs: ['media2'],
          type: 'image' as any,
          visibility: 'public' as any,
          moderationStatus: 'approved' as any,
          createdAt: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000),
          expiresAt: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000) // Expired 2 days ago
        }
      ];
      
      mockStoryRepository.findExpired.mockResolvedValue(expiredStories);
      
      const result = await storyService.findExpiredStories();
      
      expect(mockStoryRepository.findExpired).toHaveBeenCalled();
      expect(result).toEqual(expiredStories);
    });

    it('should return empty array if no expired stories found', async () => {
      mockStoryRepository.findExpired.mockResolvedValue([]);
      
      const result = await storyService.findExpiredStories();
      
      expect(mockStoryRepository.findExpired).toHaveBeenCalled();
      expect(result).toEqual([]);
    });
  });

  describe('cleanupExpiredStories', () => {
    it('should delete expired stories and return count', async () => {
      mockStoryRepository.deleteExpired.mockResolvedValue(3);
      
      const result = await storyService.cleanupExpiredStories();
      
      expect(mockStoryRepository.deleteExpired).toHaveBeenCalled();
      expect(result).toBe(3);
    });

    it('should return 0 if no expired stories to delete', async () => {
      mockStoryRepository.deleteExpired.mockResolvedValue(0);
      
      const result = await storyService.cleanupExpiredStories();
      
      expect(mockStoryRepository.deleteExpired).toHaveBeenCalled();
      expect(result).toBe(0);
    });
  });
});