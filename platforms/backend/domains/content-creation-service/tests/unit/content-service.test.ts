import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { ContentService } from '../../src/application/services/ContentService';
import { ContentRepository } from '../../src/repositories/ContentRepository';
import { CollaborativeContentRepository } from '../../src/repositories/CollaborativeContentRepository';
import { CollaborativeBoardRepository } from '../../src/repositories/CollaborativeBoardRepository';
import { StoryRepository } from '../../src/repositories/StoryRepository';
import { StoryChapterRepository } from '../../src/repositories/StoryRepository';
import { NotFoundError, ValidationError } from '../../src/domain/errors/CustomError';
import { v4 as uuidv4 } from 'uuid';

// Mock repositories
jest.mock('../../src/repositories/ContentRepository');
jest.mock('../../src/repositories/CollaborativeContentRepository');
jest.mock('../../src/repositories/CollaborativeBoardRepository');
jest.mock('../../src/repositories/StoryRepository');

describe('ContentService', () => {
  let contentService: ContentService;
  let mockContentRepository: jest.Mocked<ContentRepository>;
  let mockCollaborativeContentRepository: jest.Mocked<CollaborativeContentRepository>;
  let mockCollaborativeBoardRepository: jest.Mocked<CollaborativeBoardRepository>;
  let mockStoryRepository: jest.Mocked<StoryRepository>;
  let mockStoryChapterRepository: jest.Mocked<StoryChapterRepository>;

  beforeEach(() => {
    // Create mocked repositories
    mockContentRepository = new ContentRepository() as jest.Mocked<ContentRepository>;
    mockCollaborativeContentRepository = new CollaborativeContentRepository() as jest.Mocked<CollaborativeContentRepository>;
    mockCollaborativeBoardRepository = new CollaborativeBoardRepository() as jest.Mocked<CollaborativeBoardRepository>;
    mockStoryRepository = new StoryRepository() as jest.Mocked<StoryRepository>;
    mockStoryChapterRepository = new StoryChapterRepository() as jest.Mocked<StoryChapterRepository>;

    // Create service instance with mocked repositories
    contentService = new ContentService(
      mockContentRepository,
      mockCollaborativeContentRepository
    );

    // Mock the private properties
    (contentService as any).storyRepository = mockStoryRepository;
    (contentService as any).storyChapterRepository = mockStoryChapterRepository;
    (contentService as any).collaborativeBoardRepository = mockCollaborativeBoardRepository;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createContent', () => {
    it('should create a regular content successfully', async () => {
      const contentData = {
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Test content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const
      };

      const expectedContent = {
        id: 'content1',
        ...contentData,
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        viewOnce: false,
        allowDownload: true,
        watermark: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.createContent.mockResolvedValue(expectedContent);

      const result = await contentService.createContent(contentData);

      expect(mockContentRepository.createContent).toHaveBeenCalledWith(contentData);
      expect(result).toEqual(expectedContent);
    });

    it('should create collaborative content with collaborative entry', async () => {
      const contentData = {
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Test collaborative content',
        isCollaborative: true,
        collaborators: ['user2'],
        privacy: 'public' as const
      };

      const baseContent = {
        id: 'content1',
        ...contentData,
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        viewOnce: false,
        allowDownload: true,
        watermark: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      const collaborativeData = {
        id: 'collab1',
        baseContentId: 'content1',
        contributors: ['user1', 'user2'],
        versionHistory: [{
          version: 1,
          content: 'Test collaborative content',
          contributorId: 'user1',
          timestamp: expect.any(Date),
          changes: 'Initial content creation'
        }],
        currentVersion: 1,
        conflictResolution: {
          conflicts: [],
          resolvedBy: 'user1',
          resolutionNotes: 'Initial creation'
        },
        lastModifiedBy: 'user1',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.createContent.mockResolvedValue(baseContent);
      mockCollaborativeContentRepository.createCollaborativeContent.mockResolvedValue(collaborativeData);

      const result = await contentService.createContent(contentData);

      expect(mockContentRepository.createContent).toHaveBeenCalledWith(contentData);
      expect(mockCollaborativeContentRepository.createCollaborativeContent).toHaveBeenCalledWith(
        expect.objectContaining({
          baseContentId: 'content1',
          contributors: ['user1', 'user2']
        })
      );
      expect(result).toEqual(baseContent);
    });
  });

  describe('createCollaborativeBoard', () => {
    it('should create a collaborative board successfully', async () => {
      const boardData = {
        title: 'Test Board',
        type: 'moodboard' as const,
        ownerId: 'user1',
        ownerPersonaId: 'persona1',
        collaborators: ['user2'],
        items: [],
        privacy: 'public' as const,
        isArchived: false
      };

      const expectedBoard = {
        id: 'board1',
        ...boardData,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockCollaborativeBoardRepository.createBoard.mockResolvedValue(expectedBoard);

      const result = await contentService.createCollaborativeBoard(boardData);

      expect(mockCollaborativeBoardRepository.createBoard).toHaveBeenCalledWith(boardData);
      expect(result).toEqual(expectedBoard);
    });
  });

  describe('createInteractiveStory', () => {
    it('should create an interactive story successfully', async () => {
      const storyData = {
        title: 'Test Story',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        chapters: [],
        contributors: ['user1']
      };

      const expectedStory = {
        id: 'story1',
        ...storyData,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockStoryRepository.createStory.mockResolvedValue(expectedStory);

      const result = await contentService.createInteractiveStory(storyData);

      expect(mockStoryRepository.createStory).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'Test Story',
          authorId: 'user1',
          isActive: true
        })
      );
      expect(result).toEqual(expectedStory);
    });
  });

  describe('content expiry', () => {
    it('should cleanup expired content', async () => {
      mockContentRepository.deleteExpiredContent.mockResolvedValue(5);

      const result = await contentService.cleanupExpiredContent();

      expect(mockContentRepository.deleteExpiredContent).toHaveBeenCalled();
      expect(result).toBe(5);
    });
  });

  describe('view-once functionality', () => {
    it('should handle view-once content deletion', async () => {
      const content = {
        id: 'content1',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Test content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const,
        viewOnce: true,
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        allowDownload: true,
        watermark: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.findContentById.mockResolvedValue(content);
      mockContentRepository.deleteContent.mockResolvedValue(true);

      const result = await contentService.handleViewOnceContent('content1');

      expect(mockContentRepository.findContentById).toHaveBeenCalledWith('content1');
      expect(mockContentRepository.deleteContent).toHaveBeenCalledWith('content1');
      expect(result).toBe(true);
    });

    it('should throw error if content is not view-once', async () => {
      const content = {
        id: 'content1',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Test content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const,
        viewOnce: false, // Not view-once
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        allowDownload: true,
        watermark: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.findContentById.mockResolvedValue(content);

      await expect(contentService.handleViewOnceContent('content1')).rejects.toThrow(ValidationError);
    });
  });

  describe('download permissions', () => {
    it('should allow download if content allows it and user has permission', async () => {
      const content = {
        id: 'content1',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Test content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const,
        allowDownload: true,
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        viewOnce: false,
        watermark: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.findContentById.mockResolvedValue(content);

      const result = await contentService.checkDownloadPermission('content1', 'user2');

      expect(mockContentRepository.findContentById).toHaveBeenCalledWith('content1');
      expect(result).toBe(true);
    });

    it('should deny download if content does not allow it', async () => {
      const content = {
        id: 'content1',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Test content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const,
        allowDownload: false, // Download not allowed
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        viewOnce: false,
        watermark: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.findContentById.mockResolvedValue(content);

      const result = await contentService.checkDownloadPermission('content1', 'user2');

      expect(result).toBe(false);
    });
  });

  describe('watermarking', () => {
    it('should apply watermark if enabled', async () => {
      const content = {
        id: 'content1',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Original content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const,
        watermark: true, // Watermark enabled
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        viewOnce: false,
        allowDownload: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.findContentById.mockResolvedValue(content);

      const result = await contentService.applyWatermark('content1', { text: '© Test' });

      expect(mockContentRepository.findContentById).toHaveBeenCalledWith('content1');
      expect(result).toBe('Original content\n\n[© Test]');
    });

    it('should not apply watermark if disabled', async () => {
      const content = {
        id: 'content1',
        authorId: 'user1',
        authorPersonaId: 'persona1',
        type: 'text' as const,
        content: 'Original content',
        isCollaborative: false,
        collaborators: [],
        privacy: 'public' as const,
        watermark: false, // Watermark disabled
        title: undefined,
        mediaUrls: [],
        expiry: undefined,
        viewOnce: false,
        allowDownload: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockContentRepository.findContentById.mockResolvedValue(content);

      const result = await contentService.applyWatermark('content1');

      expect(result).toBe('Original content');
    });
  });
});