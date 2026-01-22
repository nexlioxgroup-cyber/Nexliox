import { Content, CollaborativeContent, InteractiveStory, StoryChapter, CollaborativeBoard } from '../../models';
import { ContentRepository } from '../../repositories/ContentRepository';
import { CollaborativeContentRepository } from '../../repositories/CollaborativeContentRepository';
import { StoryRepository, StoryChapterRepository } from '../../repositories/StoryRepository';
import { CollaborativeBoardRepository } from '../../repositories/CollaborativeBoardRepository';
import { NotFoundError, ValidationError } from '../../domain/errors/CustomError';
import { logger } from '../../utils/logger';
import { v4 as uuidv4 } from 'uuid';

export interface IContentService {
  createContent(contentData: Omit<Content, 'id' | 'createdAt' | 'updatedAt'>): Promise<Content>;
  getContentById(id: string): Promise<Content | null>;
  getContentsByAuthorId(authorId: string, limit?: number, offset?: number): Promise<Content[]>;
  getContentsByPersonaId(personaId: string, limit?: number, offset?: number): Promise<Content[]>;
  updateContent(id: string, updateData: Partial<Content>): Promise<Content | null>;
  deleteContent(id: string): Promise<boolean>;
  
  // Collaborative content methods
  createCollaborativeContent(collaborativeData: Omit<CollaborativeContent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CollaborativeContent>;
  getCollaborativeContentByBaseContentId(baseContentId: string): Promise<CollaborativeContent | null>;
  addCollaborator(contentId: string, userId: string): Promise<CollaborativeContent | null>;
  removeCollaborator(contentId: string, userId: string): Promise<CollaborativeContent | null>;
  addVersionHistory(contentId: string, versionEntry: { version: number; content: string; contributorId: string; timestamp: Date; changes: string; }): Promise<CollaborativeContent | null>;
  
  // Interactive story methods
  createInteractiveStory(storyData: Omit<InteractiveStory, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<InteractiveStory>;
  getInteractiveStoryById(id: string): Promise<InteractiveStory | null>;
  addChapterToStory(storyId: string, contentId: string, authorId: string, authorPersonaId: string, sequence: number): Promise<StoryChapter>;
  getStoryChapters(storyId: string): Promise<StoryChapter[]>;
  
  // Collaborative board methods
  createCollaborativeBoard(boardData: Omit<CollaborativeBoard, 'id' | 'createdAt' | 'updatedAt'>): Promise<CollaborativeBoard>;
  getBoardById(id: string): Promise<CollaborativeBoard | null>;
  getBoardsByOwnerId(ownerId: string, limit?: number, offset?: number): Promise<CollaborativeBoard[]>;
  getBoardsByCollaboratorId(collaboratorId: string, limit?: number, offset?: number): Promise<CollaborativeBoard[]>;
  updateBoard(id: string, updateData: Partial<CollaborativeBoard>): Promise<CollaborativeBoard | null>;
  deleteBoard(id: string): Promise<boolean>;
  addItemToBoard(boardId: string, item: { contentId: string; position: number; addedBy: string; metadata: Record<string, any>; }): Promise<CollaborativeBoard | null>;
  removeItemFromBoard(boardId: string, itemId: string): Promise<CollaborativeBoard | null>;
  
  // Content expiry and lifecycle
  cleanupExpiredContent(): Promise<number>;
  handleViewOnceContent(contentId: string): Promise<boolean>;
  
  // Download permissions and watermarking
  checkDownloadPermission(contentId: string, userId: string): Promise<boolean>;
  applyWatermark(contentId: string, watermarkOptions?: Record<string, any>): Promise<string>;
}

export class ContentService implements IContentService {
  private storyRepository: StoryRepository;
  private storyChapterRepository: StoryChapterRepository;
  private collaborativeBoardRepository: CollaborativeBoardRepository;

  constructor(
    private contentRepository: ContentRepository,
    private collaborativeContentRepository: CollaborativeContentRepository
  ) {
    this.storyRepository = new StoryRepository();
    this.storyChapterRepository = new StoryChapterRepository();
    this.collaborativeBoardRepository = new CollaborativeBoardRepository();
  }

  async createContent(contentData: Omit<Content, 'id' | 'createdAt' | 'updatedAt'>): Promise<Content> {
    // Validate content data
    this.validateContentData(contentData);

    // Check if content is collaborative and handle accordingly
    if (contentData.isCollaborative) {
      // Create the base content first
      const baseContent = await this.contentRepository.createContent(contentData);
      
      // Create collaborative content entry
      const collaborativeData: Omit<CollaborativeContent, 'id' | 'createdAt' | 'updatedAt'> = {
        baseContentId: baseContent.id,
        contributors: [contentData.authorId, ...contentData.collaborators],
        versionHistory: [{
          version: 1,
          content: contentData.content,
          contributorId: contentData.authorId,
          timestamp: new Date(),
          changes: 'Initial content creation'
        }],
        currentVersion: 1,
        conflictResolution: {
          conflicts: [],
          resolvedBy: contentData.authorId,
          resolutionNotes: 'Initial creation'
        },
        lastModifiedBy: contentData.authorId
      };

      await this.collaborativeContentRepository.createCollaborativeContent(collaborativeData);
      
      return baseContent;
    }

    // Create regular content
    return await this.contentRepository.createContent(contentData);
  }

  async getContentById(id: string): Promise<Content | null> {
    return await this.contentRepository.findContentById(id);
  }

  async getContentsByAuthorId(authorId: string, limit: number = 20, offset: number = 0): Promise<Content[]> {
    return await this.contentRepository.findContentsByAuthorId(authorId, limit, offset);
  }

  async getContentsByPersonaId(personaId: string, limit: number = 20, offset: number = 0): Promise<Content[]> {
    return await this.contentRepository.findContentsByPersonaId(personaId, limit, offset);
  }

  async updateContent(id: string, updateData: Partial<Content>): Promise<Content | null> {
    // Validate update data if provided
    if (updateData) {
      this.validateContentData(updateData, true);
    }

    const existingContent = await this.contentRepository.findContentById(id);
    if (!existingContent) {
      throw new NotFoundError(`Content with ID ${id} not found`);
    }

    // If updating collaborators for collaborative content, update collaborative content as well
    if (existingContent.isCollaborative && updateData.collaborators) {
      const collaborativeContent = await this.collaborativeContentRepository.findCollaborativeContentByBaseContentId(id);
      if (collaborativeContent) {
        // Add new collaborators to the collaborative content
        const newCollaborators = updateData.collaborators.filter(
          userId => !collaborativeContent.contributors.includes(userId)
        );
        
        let updatedCollaborativeContent = collaborativeContent;
        for (const userId of newCollaborators) {
          updatedCollaborativeContent = await this.collaborativeContentRepository.addCollaborator(
            collaborativeContent.id, 
            userId
          ) || updatedCollaborativeContent;
        }
      }
    }

    return await this.contentRepository.updateContent(id, updateData);
  }

  async deleteContent(id: string): Promise<boolean> {
    // If it's collaborative content, also delete the collaborative content entry
    const collaborativeContent = await this.collaborativeContentRepository.findCollaborativeContentByBaseContentId(id);
    if (collaborativeContent) {
      await this.collaborativeContentRepository.deleteCollaborativeContent(collaborativeContent.id);
    }

    return await this.contentRepository.deleteContent(id);
  }

  // Collaborative content methods
  async createCollaborativeContent(collaborativeData: Omit<CollaborativeContent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CollaborativeContent> {
    return await this.collaborativeContentRepository.createCollaborativeContent(collaborativeData);
  }

  async getCollaborativeContentByBaseContentId(baseContentId: string): Promise<CollaborativeContent | null> {
    return await this.collaborativeContentRepository.findCollaborativeContentByBaseContentId(baseContentId);
  }

  async addCollaborator(contentId: string, userId: string): Promise<CollaborativeContent | null> {
    const collaborativeContent = await this.collaborativeContentRepository.findCollaborativeContentByBaseContentId(contentId);
    if (!collaborativeContent) {
      throw new NotFoundError(`Collaborative content for base content ID ${contentId} not found`);
    }

    return await this.collaborativeContentRepository.addCollaborator(collaborativeContent.id, userId);
  }

  async removeCollaborator(contentId: string, userId: string): Promise<CollaborativeContent | null> {
    const collaborativeContent = await this.collaborativeContentRepository.findCollaborativeContentByBaseContentId(contentId);
    if (!collaborativeContent) {
      throw new NotFoundError(`Collaborative content for base content ID ${contentId} not found`);
    }

    return await this.collaborativeContentRepository.removeCollaborator(collaborativeContent.id, userId);
  }

  async addVersionHistory(contentId: string, versionEntry: { version: number; content: string; contributorId: string; timestamp: Date; changes: string; }): Promise<CollaborativeContent | null> {
    const collaborativeContent = await this.collaborativeContentRepository.findCollaborativeContentByBaseContentId(contentId);
    if (!collaborativeContent) {
      throw new NotFoundError(`Collaborative content for base content ID ${contentId} not found`);
    }

    return await this.collaborativeContentRepository.addVersionHistory(collaborativeContent.id, versionEntry);
  }

  // Interactive story methods
  async createInteractiveStory(storyData: Omit<InteractiveStory, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<InteractiveStory> {
    const storyToCreate: Omit<InteractiveStory, 'id' | 'createdAt' | 'updatedAt'> = {
      title: storyData.title,
      authorId: storyData.authorId,
      authorPersonaId: storyData.authorPersonaId,
      chapters: storyData.chapters || [],
      contributors: storyData.contributors || [storyData.authorId],
      isActive: true
    };

    const newStory = await this.storyRepository.createStory(storyToCreate);

    // Create the first content for the story if provided
    if (storyData.chapters && storyData.chapters.length > 0) {
      for (const [index, chapterContentId] of storyData.chapters.entries()) {
        // Create a story chapter entry for each content ID
        await this.addChapterToStory(newStory.id, chapterContentId, newStory.authorId, newStory.authorPersonaId, index);
      }
    }

    return newStory;
  }

  async getInteractiveStoryById(id: string): Promise<InteractiveStory | null> {
    return await this.storyRepository.findStoryById(id);
  }

  async addChapterToStory(storyId: string, contentId: string, authorId: string, authorPersonaId: string, sequence: number): Promise<StoryChapter> {
    // First, add the content ID to the story's chapters array
    const existingStory = await this.storyRepository.findStoryById(storyId);
    if (!existingStory) {
      throw new NotFoundError(`Story with ID ${storyId} not found`);
    }
    
    // Update the story's chapters array to include the new content ID
    const updatedChapters = [...existingStory.chapters, contentId];
    await this.storyRepository.updateStory(storyId, { chapters: updatedChapters });

    // Create the story chapter record
    const chapterData: Omit<StoryChapter, 'id' | 'createdAt'> = {
      storyId,
      contentId,
      authorId,
      authorPersonaId,
      sequence
    };

    return await this.storyChapterRepository.createChapter(chapterData);
  }

  async getStoryChapters(storyId: string): Promise<StoryChapter[]> {
    return await this.storyChapterRepository.findChaptersByStoryId(storyId);
  }

  // Collaborative board methods
  async createCollaborativeBoard(boardData: Omit<CollaborativeBoard, 'id' | 'createdAt' | 'updatedAt'>): Promise<CollaborativeBoard> {
    return await this.collaborativeBoardRepository.createBoard(boardData);
  }

  async getBoardById(id: string): Promise<CollaborativeBoard | null> {
    return await this.collaborativeBoardRepository.findBoardById(id);
  }

  async getBoardsByOwnerId(ownerId: string, limit: number = 20, offset: number = 0): Promise<CollaborativeBoard[]> {
    return await this.collaborativeBoardRepository.findBoardsByOwnerId(ownerId, limit, offset);
  }

  async getBoardsByCollaboratorId(collaboratorId: string, limit: number = 20, offset: number = 0): Promise<CollaborativeBoard[]> {
    return await this.collaborativeBoardRepository.findBoardsByCollaboratorId(collaboratorId, limit, offset);
  }

  async updateBoard(id: string, updateData: Partial<CollaborativeBoard>): Promise<CollaborativeBoard | null> {
    return await this.collaborativeBoardRepository.updateBoard(id, updateData);
  }

  async deleteBoard(id: string): Promise<boolean> {
    return await this.collaborativeBoardRepository.deleteBoard(id);
  }

  async addItemToBoard(boardId: string, item: { contentId: string; position: number; addedBy: string; metadata: Record<string, any>; }): Promise<CollaborativeBoard | null> {
    return await this.collaborativeBoardRepository.addItemToBoard(boardId, item);
  }

  async removeItemFromBoard(boardId: string, itemId: string): Promise<CollaborativeBoard | null> {
    return await this.collaborativeBoardRepository.removeItemFromBoard(boardId, itemId);
  }

  // Content expiry and lifecycle
  async cleanupExpiredContent(): Promise<number> {
    const deletedCount = await this.contentRepository.deleteExpiredContent();
    logger.info(`Cleaned up ${deletedCount} expired content items`);
    return deletedCount;
  }

  async handleViewOnceContent(contentId: string): Promise<boolean> {
    const content = await this.contentRepository.findContentById(contentId);
    
    if (!content) {
      throw new NotFoundError(`Content with ID ${contentId} not found`);
    }
    
    if (!content.viewOnce) {
      throw new ValidationError(`Content with ID ${contentId} is not view-once`);
    }
    
    // Delete the content immediately after viewing
    const deleted = await this.contentRepository.deleteContent(contentId);
    
    if (deleted) {
      logger.info(`View-once content ${contentId} deleted after viewing`);
      return true;
    }
    
    return false;
  }

  async checkDownloadPermission(contentId: string, userId: string): Promise<boolean> {
    const content = await this.contentRepository.findContentById(contentId);
    
    if (!content) {
      throw new NotFoundError(`Content with ID ${contentId} not found`);
    }
    
    // Check if download is allowed based on content settings and user permissions
    if (!content.allowDownload) {
      logger.info(`Download not allowed for content ${contentId}`);
      return false;
    }
    
    // For collaborative content, check if user is a collaborator
    if (content.isCollaborative && content.collaborators && !content.collaborators.includes(userId)) {
      logger.info(`User ${userId} is not a collaborator for content ${contentId}`);
      return false;
    }
    
    // Check privacy settings
    if (content.privacy === 'private' && content.authorId !== userId) {
      logger.info(`User ${userId} does not have access to private content ${contentId}`);
      return false;
    }
    
    if (content.privacy === 'persona_only' && content.authorPersonaId !== userId) {
      logger.info(`User ${userId} does not have access to persona-only content ${contentId}`);
      return false;
    }
    
    // For friends-only content, check if user is a friend of the author
    // This would typically involve checking a friends table or social graph
    if (content.privacy === 'friends') {
      // In a real implementation, this would check if the user is a friend of the content author
      // For now, we'll allow access
      logger.info(`Download permission check passed for friends-only content ${contentId} for user ${userId}`);
    }
    
    logger.info(`Download permission granted for content ${contentId} to user ${userId}`);
    return true;
  }

  async applyWatermark(contentId: string, watermarkOptions?: Record<string, any>): Promise<string> {
    const content = await this.contentRepository.findContentById(contentId);
    
    if (!content) {
      throw new NotFoundError(`Content with ID ${contentId} not found`);
    }
    
    // Check if watermarking is enabled for this content
    if (!content.watermark) {
      logger.info(`Watermarking not enabled for content ${contentId}, returning original`);
      return content.content; // Return original content if no watermarking needed
    }
    
    // In a real implementation, this would apply actual watermarking to media files
    // For now, we'll simulate by adding a watermark text to the content
    const watermarkText = watermarkOptions?.text || '© Nexliox';
    const watermarkPosition = watermarkOptions?.position || 'bottom-right';
    
    // For text content, we'll add the watermark to the content
    if (['text', 'interactive', 'story'].includes(content.type)) {
      const watermarkedContent = `${content.content}\n\n[${watermarkText}]`;
      logger.info(`Applied text watermark to content ${contentId}`);
      return watermarkedContent;
    }
    
    // For media content (image, video), we would typically process the actual media file
    // This would require integration with image/video processing libraries
    // For now, we'll return the original content and note that watermarking is simulated
    logger.info(`Watermarking simulated for media content ${contentId}. In production, this would apply watermark to the actual media file.`);
    return content.content;
  }

  private validateContentData(contentData: Partial<Content>, isUpdate: boolean = false): void {
    // Validate required fields for new content
    if (!isUpdate) {
      if (!contentData.authorId) {
        throw new ValidationError('Author ID is required');
      }
      if (!contentData.type) {
        throw new ValidationError('Content type is required');
      }
      if (!['text', 'image', 'video', 'interactive', 'story', 'reel'].includes(contentData.type)) {
        throw new ValidationError(`Invalid content type: ${contentData.type}`);
      }
    }

    // Validate viewOnce and expiry constraints
    if (contentData.viewOnce && contentData.expiry) {
      // View-once content should not have an expiry time since it's deleted after viewing
      logger.warn('Content cannot be both view-once and have an expiry time');
    }

    // Validate privacy settings
    if (contentData.privacy && !['public', 'friends', 'persona_only', 'private'].includes(contentData.privacy)) {
      throw new ValidationError(`Invalid privacy setting: ${contentData.privacy}`);
    }

    // Validate collaborative settings
    if (contentData.isCollaborative && (!contentData.collaborators || contentData.collaborators.length === 0)) {
      throw new ValidationError('Collaborative content must have at least one collaborator');
    }
  }
}