import fastify from 'fastify';
import { StoryController } from '../../src/presentation/controllers/StoryController';
import { StoryServiceImpl } from '../../src/application/services/StoryServiceImpl';

// Mock services
const mockStoryService = {
  createStory: jest.fn(),
  getStoryById: jest.fn(),
  getStoriesByUserId: jest.fn(),
  updateStory: jest.fn(),
  deleteStory: jest.fn(),
  recordStoryView: jest.fn(),
  getStoryViews: jest.fn(),
  saveToHighlights: jest.fn(),
  getHighlightsByUserId: jest.fn()
};

describe('Story API', () => {
  let app: any;

  beforeEach(() => {
    app = fastify({ logger: false });
    
    // Mock authentication decorator
    app.decorate('authenticate', async (request: any, reply: any) => {
      // Mock authentication - allow all requests
    });
    
    // Create controller with mock service
    const storyController = new StoryController(mockStoryService as any);
    storyController.registerRoutes(app);
    
    jest.clearAllMocks();
  });

  afterEach(() => {
    app.close();
  });

  describe('POST /stories/upload-init', () => {
    it('should initialize story upload', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/stories/upload-init',
        payload: {
          type: 'image',
          size: 1024
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.uploadUrl).toBeDefined();
      expect(payload.storyId).toBeDefined();
    });

    it('should return 400 for invalid story type', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/stories/upload-init',
        payload: {
          type: 'invalid',
          size: 1024
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /stories/upload-complete', () => {
    it('should complete story upload', async () => {
      const now = new Date();
      const mockStory = {
        id: 'story123',
        userId: 'user123',
        mediaRefs: ['media1'],
        type: 'image',
        visibility: 'public',
        moderationStatus: 'pending',
        createdAt: now,
        expiresAt: now
      };
      
      mockStoryService.createStory.mockResolvedValue(mockStory);

      const response = await app.inject({
        method: 'POST',
        url: '/stories/upload-complete',
        payload: {
          storyId: '550e8400-e29b-41d4-a716-446655440000',
          mediaRefs: ['media1'],
          type: 'image'
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      // Compare the structure but not the exact date objects since they'll be serialized
      expect(payload.story.id).toBe(mockStory.id);
      expect(payload.story.userId).toBe(mockStory.userId);
      expect(payload.story.mediaRefs).toEqual(mockStory.mediaRefs);
      expect(payload.story.type).toBe(mockStory.type);
      expect(payload.story.visibility).toBe(mockStory.visibility);
      expect(payload.story.moderationStatus).toBe(mockStory.moderationStatus);
      // Dates will be strings in JSON, so we just check they exist
      expect(payload.story.createdAt).toBeDefined();
      expect(payload.story.expiresAt).toBeDefined();
    });

    it('should return 400 when storyId is missing', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/stories/upload-complete',
        payload: {
          mediaRefs: ['media1'],
          type: 'image'
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /stories/:userId/timeline', () => {
    it('should retrieve user story timeline', async () => {
      const now = new Date();
      const mockStories = [
        {
          id: 'story123',
          userId: 'user123',
          mediaRefs: ['media1'],
          type: 'image',
          visibility: 'public',
          moderationStatus: 'approved',
          createdAt: now,
          expiresAt: now
        }
      ];
      
      mockStoryService.getStoriesByUserId.mockResolvedValue(mockStories);

      const response = await app.inject({
        method: 'GET',
        url: '/stories/user123/timeline'
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      // Compare the structure but not the exact date objects since they'll be serialized
      expect(payload.stories[0].id).toBe(mockStories[0].id);
      expect(payload.stories[0].userId).toBe(mockStories[0].userId);
      expect(payload.stories[0].mediaRefs).toEqual(mockStories[0].mediaRefs);
      expect(payload.stories[0].type).toBe(mockStories[0].type);
      expect(payload.stories[0].visibility).toBe(mockStories[0].visibility);
      expect(payload.stories[0].moderationStatus).toBe(mockStories[0].moderationStatus);
      // Dates will be strings in JSON, so we just check they exist
      expect(payload.stories[0].createdAt).toBeDefined();
      expect(payload.stories[0].expiresAt).toBeDefined();
    });
  });

  describe('GET /stories/:storyId', () => {
    it('should retrieve a specific story', async () => {
      const now = new Date();
      const mockStory = {
        id: 'story123',
        userId: 'user123',
        mediaRefs: ['media1'],
        type: 'image',
        visibility: 'public',
        moderationStatus: 'approved',
        createdAt: now,
        expiresAt: now
      };
      
      mockStoryService.getStoryById.mockResolvedValue(mockStory);

      const response = await app.inject({
        method: 'GET',
        url: '/stories/story123'
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      // Compare the structure but not the exact date objects since they'll be serialized
      expect(payload.story.id).toBe(mockStory.id);
      expect(payload.story.userId).toBe(mockStory.userId);
      expect(payload.story.mediaRefs).toEqual(mockStory.mediaRefs);
      expect(payload.story.type).toBe(mockStory.type);
      expect(payload.story.visibility).toBe(mockStory.visibility);
      expect(payload.story.moderationStatus).toBe(mockStory.moderationStatus);
      // Dates will be strings in JSON, so we just check they exist
      expect(payload.story.createdAt).toBeDefined();
      expect(payload.story.expiresAt).toBeDefined();
    });

    it('should return 404 when story is not found', async () => {
      mockStoryService.getStoryById.mockResolvedValue(null);

      const response = await app.inject({
        method: 'GET',
        url: '/stories/nonexistent'
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('DELETE /stories/:storyId', () => {
    it('should delete a story', async () => {
      mockStoryService.deleteStory.mockResolvedValue(undefined);

      const response = await app.inject({
        method: 'DELETE',
        url: '/stories/story123'
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.message).toBe('Story deleted successfully');
    });
  });

  describe('POST /stories/:storyId/interact', () => {
    it('should record a story view', async () => {
      const now = new Date();
      const mockView = {
        id: 'view123',
        storyId: 'story123',
        viewerId: 'viewer123',
        viewSeconds: 5,
        createdAt: now
      };
      
      mockStoryService.recordStoryView.mockResolvedValue(mockView);

      const response = await app.inject({
        method: 'POST',
        url: '/stories/story123/interact',
        payload: {
          type: 'view',
          data: { viewSeconds: 5 }
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.message).toBe('View recorded');
      // Compare the structure but not the exact date objects since they'll be serialized
      expect(payload.view.id).toBe(mockView.id);
      expect(payload.view.storyId).toBe(mockView.storyId);
      expect(payload.view.viewerId).toBe(mockView.viewerId);
      expect(payload.view.viewSeconds).toBe(mockView.viewSeconds);
      // Date will be a string in JSON, so we just check it exists
      expect(payload.view.createdAt).toBeDefined();
    });

    it('should return 400 for invalid interaction type', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/stories/story123/interact',
        payload: {
          type: 'invalid',
          data: {}
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /stories/:storyId/save-highlight', () => {
    it('should save story to highlights', async () => {
      const now = new Date();
      const mockHighlight = {
        id: 'highlight123',
        userId: 'user123',
        storyRefs: ['story123'],
        createdAt: now
      };
      
      mockStoryService.saveToHighlights.mockResolvedValue(mockHighlight);

      const response = await app.inject({
        method: 'POST',
        url: '/stories/story123/save-highlight'
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.message).toBe('Story saved to highlights');
      // Compare the structure but not the exact date objects since they'll be serialized
      expect(payload.highlight.id).toBe(mockHighlight.id);
      expect(payload.highlight.userId).toBe(mockHighlight.userId);
      expect(payload.highlight.storyRefs).toEqual(mockHighlight.storyRefs);
      // Date will be a string in JSON, so we just check it exists
      expect(payload.highlight.createdAt).toBeDefined();
    });
  });
});