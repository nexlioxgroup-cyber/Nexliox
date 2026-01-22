import { StoryServiceImpl } from '../../src/application/services/StoryServiceImpl';
import { Story, StoryView, StoryType, StoryVisibility, ModerationStatus, CreatorTier } from '../../src/domain/models';

// Mock repositories
const mockStoryRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findExpired: jest.fn()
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

describe('StoryService', () => {
  let storyService: StoryServiceImpl;

  beforeEach(() => {
    storyService = new StoryServiceImpl(
      mockStoryRepository as any,
      mockStoryViewRepository as any,
      mockHighlightRepository as any,
      mockCreatorService as any,
      {} as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('createStory', () => {
    it('should create a story with default values', async () => {
      const storyData: Omit<Story, 'id' | 'createdAt'> = {
        userId: 'user123',
        mediaRefs: ['media1', 'media2'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      };
      
      const expectedStory: Story = {
        ...storyData,
        id: 'story123',
        createdAt: new Date()
      } as Story;
      
      mockStoryRepository.create.mockResolvedValue(expectedStory);
      
      const result = await storyService.createStory(storyData);
      
      expect(result).toEqual(expectedStory);
      expect(mockStoryRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        ...storyData
      }));
    });

    it('should throw an error if user ID is missing', async () => {
      const storyData = {
        mediaRefs: ['media1', 'media2'],
        type: StoryType.IMAGE
      } as any;
      
      await expect(storyService.createStory(storyData))
        .rejects
        .toThrow('User ID is required');
    });

    it('should create a story with standard TTL for standard creator', async () => {
      const storyData: Omit<Story, 'id' | 'createdAt'> = {
        userId: 'user123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING,
        expiresAt: undefined as any // Let service calculate TTL
      };
      
      const expectedStory: Story = {
        ...storyData,
        id: 'story123',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      } as Story;
      
      mockStoryRepository.create.mockResolvedValue(expectedStory);
      mockCreatorService.getCreatorTier.mockResolvedValue(CreatorTier.STANDARD);
      
      const result = await storyService.createStory(storyData);
      
      expect(result).toEqual(expectedStory);
      expect(mockCreatorService.getCreatorTier).toHaveBeenCalledWith('user123');
      expect(mockStoryRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'user123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING
      }));
    });

    it('should create a story with premium TTL for premium creator', async () => {
      const storyData: Omit<Story, 'id' | 'createdAt'> = {
        userId: 'premiumUser123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING,
        expiresAt: undefined as any // Let service calculate TTL
      };
      
      const expectedStory: Story = {
        ...storyData,
        id: 'story123',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000) // 48 hours
      } as Story;
      
      mockStoryRepository.create.mockResolvedValue(expectedStory);
      mockCreatorService.getCreatorTier.mockResolvedValue(CreatorTier.PREMIUM);
      
      const result = await storyService.createStory(storyData);
      
      expect(result).toEqual(expectedStory);
      expect(mockCreatorService.getCreatorTier).toHaveBeenCalledWith('premiumUser123');
      expect(mockStoryRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'premiumUser123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING
      }));
    });

    it('should create a story with verified TTL for verified creator', async () => {
      const storyData: Omit<Story, 'id' | 'createdAt'> = {
        userId: 'verifiedUser123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING,
        expiresAt: undefined as any // Let service calculate TTL
      };
      
      const expectedStory: Story = {
        ...storyData,
        id: 'story123',
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000) // 72 hours
      } as Story;
      
      mockStoryRepository.create.mockResolvedValue(expectedStory);
      mockCreatorService.getCreatorTier.mockResolvedValue(CreatorTier.VERIFIED);
      
      const result = await storyService.createStory(storyData);
      
      expect(result).toEqual(expectedStory);
      expect(mockCreatorService.getCreatorTier).toHaveBeenCalledWith('verifiedUser123');
      expect(mockStoryRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'verifiedUser123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING
      }));
    });
  });

  describe('getStoryById', () => {
    it('should return a story by ID', async () => {
      const story = {
        id: 'story123',
        userId: 'user123',
        mediaRefs: ['media1'],
        type: 'image' as const,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.APPROVED,
        createdAt: new Date(),
        expiresAt: new Date()
      };
      
      mockStoryRepository.findById.mockResolvedValue(story);
      
      const result = await storyService.getStoryById('story123');
      
      expect(result).toEqual(story);
      expect(mockStoryRepository.findById).toHaveBeenCalledWith('story123');
    });

    it('should return null if story is not found', async () => {
      mockStoryRepository.findById.mockResolvedValue(null);
      
      const result = await storyService.getStoryById('nonexistent');
      
      expect(result).toBeNull();
    });
  });

  describe('deleteStory', () => {
    it('should delete a story and its views', async () => {
      await storyService.deleteStory('story123');
      
      expect(mockStoryViewRepository.deleteByStoryId).toHaveBeenCalledWith('story123');
      expect(mockStoryRepository.delete).toHaveBeenCalledWith('story123');
    });
  });

  describe('recordStoryView', () => {
    it('should record a story view with sufficient view time', async () => {
      const storyViewData = {
        storyId: 'story123',
        viewerId: 'viewer123',
        viewSeconds: 5.5
      };
      
      const expectedStoryView: StoryView = {
        ...storyViewData,
        id: 'view123',
        createdAt: new Date()
      } as StoryView;
      
      mockStoryViewRepository.create.mockResolvedValue(expectedStoryView);
      
      const result = await storyService.recordStoryView(storyViewData);
      
      expect(result).toEqual(expectedStoryView);
      expect(mockStoryViewRepository.create).toHaveBeenCalledWith(expect.objectContaining({
        ...storyViewData
      }));
    });

    it('should reject views with insufficient view time', async () => {
      const storyViewData = {
        storyId: 'story123',
        viewerId: 'viewer123',
        viewSeconds: 1.5 // Less than minimum of 2 seconds
      };
      
      await expect(storyService.recordStoryView(storyViewData))
        .rejects
        .toThrow('View time must be at least 2 seconds to be credited');
    });

    it('should accept views with exactly the minimum view time', async () => {
      const storyViewData = {
        storyId: 'story123',
        viewerId: 'viewer123',
        viewSeconds: 2.0 // Exactly the minimum
      };
      
      const expectedStoryView: StoryView = {
        ...storyViewData,
        id: 'view123',
        createdAt: new Date()
      } as StoryView;
      
      mockStoryViewRepository.create.mockResolvedValue(expectedStoryView);
      
      const result = await storyService.recordStoryView(storyViewData);
      
      expect(result).toEqual(expectedStoryView);
    });
  });

  describe('saveToHighlights', () => {
    it('should enforce highlight limit from environment variable', async () => {
      // Set environment variable for testing
      process.env.NEXLIOX_STORY_HIGHLIGHT_LIMIT = '5';
      
      const existingHighlight = {
        id: 'highlight123',
        userId: 'user123',
        storyRefs: ['story1', 'story2', 'story3', 'story4', 'story5'], // Already at limit
        createdAt: new Date()
      };
      
      const storyToSave = {
        id: 'story6',
        userId: 'user123',
        mediaRefs: ['media1'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.APPROVED,
        createdAt: new Date(),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
      };
      
      mockHighlightRepository.findByUserId.mockResolvedValue([existingHighlight]);
      mockStoryRepository.findById.mockResolvedValue(storyToSave);
      mockHighlightRepository.update.mockResolvedValue({
        ...existingHighlight,
        storyRefs: ['story6', 'story1', 'story2', 'story3', 'story4'] // New story added, oldest removed
      });
      
      const result = await storyService.saveToHighlights('user123', 'story6');
      
      expect(result.storyRefs).toHaveLength(5);
      expect(result.storyRefs[0]).toBe('story6'); // New story should be first
      expect(result.storyRefs).not.toContain('story5'); // Oldest story should be removed
      
      // Clean up
      delete process.env.NEXLIOX_STORY_HIGHLIGHT_LIMIT;
    });
  });
});