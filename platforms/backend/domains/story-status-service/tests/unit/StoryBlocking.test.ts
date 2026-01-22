import { StoryServiceImpl } from '../../src/application/services/StoryServiceImpl';
import { StoryRepository, StoryViewRepository, HighlightRepository } from '../../src/domain/repositories';
import { Story, StoryType, StoryVisibility, ModerationStatus, CreatorTier } from '../../src/domain/models';
import { CreatorService } from '../../src/application/services/CreatorService';
import { SocialGraphClient } from '../../src/infrastructure/clients/SocialGraphClient';

// Mock the repositories
const mockStoryRepository: jest.Mocked<StoryRepository> = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findExpired: jest.fn(),
  deleteExpired: jest.fn(),
  blockStory: jest.fn(),
  unblockStory: jest.fn(),
  isStoryBlocked: jest.fn()
};

const mockStoryViewRepository: jest.Mocked<StoryViewRepository> = {
  create: jest.fn(),
  findByStoryId: jest.fn(),
  findByViewerId: jest.fn(),
  deleteByStoryId: jest.fn()
};

const mockHighlightRepository: jest.Mocked<HighlightRepository> = {
  create: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

// Mock the creator service
const mockCreatorService: jest.Mocked<CreatorService> = {
  getCreatorTier: jest.fn()
};

// Mock the social graph client
const mockSocialGraphClient: jest.Mocked<SocialGraphClient> = {
  isBlocked: jest.fn(),
  blockUser: jest.fn(),
  unblockUser: jest.fn()
} as any;

describe('Story Blocking', () => {
  let storyService: StoryServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service instance
    storyService = new StoryServiceImpl(
      mockStoryRepository,
      mockStoryViewRepository,
      mockHighlightRepository,
      mockCreatorService,
      mockSocialGraphClient
    );
  });

  describe('blockStory', () => {
    it('should block a story successfully', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      
      await storyService.blockStory(userId, storyId);
      
      expect(mockStoryRepository.blockStory).toHaveBeenCalledWith(userId, storyId);
    });

    it('should throw an error if user ID is missing', async () => {
      const storyId = 'story456';
      
      await expect(storyService.blockStory('', storyId)).rejects.toThrow('User ID is required');
    });

    it('should throw an error if story ID is missing', async () => {
      const userId = 'user123';
      
      await expect(storyService.blockStory(userId, '')).rejects.toThrow('Story ID is required');
    });
  });

  describe('unblockStory', () => {
    it('should unblock a story successfully', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      
      await storyService.unblockStory(userId, storyId);
      
      expect(mockStoryRepository.unblockStory).toHaveBeenCalledWith(userId, storyId);
    });

    it('should throw an error if user ID is missing', async () => {
      const storyId = 'story456';
      
      await expect(storyService.unblockStory('', storyId)).rejects.toThrow('User ID is required');
    });

    it('should throw an error if story ID is missing', async () => {
      const userId = 'user123';
      
      await expect(storyService.unblockStory(userId, '')).rejects.toThrow('Story ID is required');
    });
  });

  describe('isStoryBlocked', () => {
    it('should check if a story is blocked', async () => {
      const userId = 'user123';
      const storyId = 'story456';
      mockStoryRepository.isStoryBlocked.mockResolvedValue(true);
      
      const result = await storyService.isStoryBlocked(userId, storyId);
      
      expect(mockStoryRepository.isStoryBlocked).toHaveBeenCalledWith(userId, storyId);
      expect(result).toBe(true);
    });

    it('should throw an error if user ID is missing', async () => {
      const storyId = 'story456';
      
      await expect(storyService.isStoryBlocked('', storyId)).rejects.toThrow('User ID is required');
    });

    it('should throw an error if story ID is missing', async () => {
      const userId = 'user123';
      
      await expect(storyService.isStoryBlocked(userId, '')).rejects.toThrow('Story ID is required');
    });
  });
});