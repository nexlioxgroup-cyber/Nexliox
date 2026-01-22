import { Pool } from 'pg';
import { StoryRepositoryImpl } from '../../src/infrastructure/repositories/StoryRepositoryImpl';
import { Story, StoryType, StoryVisibility, ModerationStatus } from '../../src/domain/models';

// Mock database pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery
} as unknown as Pool;

describe('StoryRepository', () => {
  let storyRepository: StoryRepositoryImpl;

  beforeEach(() => {
    storyRepository = new StoryRepositoryImpl(mockPool);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a story', async () => {
      const storyData = {
        userId: 'user123',
        mediaRefs: ['media1', 'media2'],
        type: StoryType.IMAGE,
        visibility: StoryVisibility.PUBLIC,
        moderationStatus: ModerationStatus.PENDING,
        expiresAt: new Date()
      };
      
      const createdStory = {
        id: 'story123',
        created_at: new Date(),
        user_id: storyData.userId,
        media_refs: JSON.stringify(storyData.mediaRefs),
        type: storyData.type,
        interactive_elements: null,
        visibility: storyData.visibility,
        moderation_status: storyData.moderationStatus,
        creator_tier: 'standard',
        expires_at: storyData.expiresAt,
        mode: null,
        view_once: null,
        view_count: 0,
        is_evolving: null,
        parent_story_id: null,
        is_status_update: false,
        status_update_type: null,
        story_format: null,
        story_effects: null,
        is_archived: false
      };
      
      mockQuery.mockResolvedValue({ rows: [createdStory] });
      
      const result = await storyRepository.create(storyData);
      
      expect(result).toEqual(createdStory);
      expect(mockQuery).toHaveBeenCalled();
    });
  });

  describe('findById', () => {
    it('should find a story by ID', async () => {
      const story = {
        id: 'story123',
        user_id: 'user123',
        media_refs: JSON.stringify(['media1']),
        type: StoryType.IMAGE,
        interactive_elements: null,
        visibility: StoryVisibility.PUBLIC,
        moderation_status: ModerationStatus.APPROVED,
        creator_tier: 'standard',
        created_at: new Date(),
        expires_at: new Date(),
        mode: null,
        view_once: null,
        view_count: 0,
        is_evolving: null,
        parent_story_id: null,
        is_status_update: false,
        status_update_type: null,
        story_format: null,
        story_effects: null,
        is_archived: false
      };
      
      mockQuery.mockResolvedValue({ rows: [story] });
      
      const result = await storyRepository.findById('story123');
      
      expect(result).toEqual(story);
      expect(mockQuery).toHaveBeenCalledWith('SELECT * FROM stories WHERE id = $1', ['story123']);
    });

    it('should return null if story is not found', async () => {
      mockQuery.mockResolvedValue({ rows: [] });
      
      const result = await storyRepository.findById('nonexistent');
      
      expect(result).toBeNull();
    });
  });
});