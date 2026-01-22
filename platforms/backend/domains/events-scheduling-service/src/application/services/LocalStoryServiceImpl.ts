import { LocalStory, LocalStoryStatus, LocalStoryType } from '../../domain/models/LocalStory';
import { LocalStoryRepository } from '../../domain/repositories/LocalStoryRepository';
import { LocalStoryService } from './LocalStoryService';
import { EventNotFoundError } from '../../infrastructure/errors/CustomErrors';
import logger from '../../infrastructure/observability/logger';
import { databaseQueryDuration } from '../../infrastructure/observability/metrics';

/**
 * Local Story Service Implementation
 * 
 * This service provides business logic for managing local stories in the system.
 * It handles story lifecycle management, location-based discovery, and data validation.
 * 
 * Key responsibilities:
 * - Local story creation, retrieval, update, and deletion
 * - Local story status management (draft, published, archived)
 * - Location-based story discovery
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class LocalStoryServiceImpl implements LocalStoryService {
  /**
   * Constructor
   * @param localStoryRepository - The repository for local story data access
   */
  constructor(private localStoryRepository: LocalStoryRepository) {}

  /**
   * Retrieves a local story by its unique identifier
   * 
   * @param id - The unique identifier of the story
   * @returns The story if found, null otherwise
   * 
   * @example
   * ```typescript
   * const story = await localStoryService.getStory('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getStory(id: string): Promise<LocalStory | null> {
    const start = Date.now();
    try {
      logger.info('Fetching local story by ID', { storyId: id });
      const story = await this.localStoryRepository.findById(id);
      if (!story) {
        logger.info('Local story not found', { storyId: id });
        return null;
      }
      logger.info('Local story fetched successfully', { storyId: id });
      return story;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'local_stories').observe(duration);
    }
  }

  /**
   * Retrieves published local stories within a geographic radius
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of stories within the specified radius
   * 
   * @example
   * ```typescript
   * const stories = await localStoryService.getStoriesByLocation(40.7128, -74.0060, 5);
   * ```
   */
  async getStoriesByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<LocalStory[]> {
    const start = Date.now();
    try {
      logger.info('Fetching local stories by location', { latitude, longitude, radiusInKm });
      const stories = await this.localStoryRepository.findByLocation(latitude, longitude, radiusInKm);
      logger.info('Local stories fetched successfully', { latitude, longitude, radiusInKm, count: stories.length });
      return stories;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'local_stories').observe(duration);
    }
  }

  async getStoriesByType(storyType: LocalStoryType): Promise<LocalStory[]> {
    const start = Date.now();
    try {
      logger.info('Fetching local stories by type', { storyType });
      const stories = await this.localStoryRepository.findByType(storyType);
      logger.info('Local stories fetched successfully', { storyType, count: stories.length });
      return stories;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'local_stories').observe(duration);
    }
  }

  async getStoriesByStatus(status: LocalStoryStatus): Promise<LocalStory[]> {
    const start = Date.now();
    try {
      logger.info('Fetching local stories by status', { status });
      const stories = await this.localStoryRepository.findByStatus(status);
      logger.info('Local stories fetched successfully', { status, count: stories.length });
      return stories;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'local_stories').observe(duration);
    }
  }

  async getStoriesByAuthor(authorId: string): Promise<LocalStory[]> {
    const start = Date.now();
    try {
      logger.info('Fetching local stories by author', { authorId });
      const stories = await this.localStoryRepository.findByAuthor(authorId);
      logger.info('Local stories fetched successfully', { authorId, count: stories.length });
      return stories;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'local_stories').observe(duration);
    }
  }

  async getStoriesByTags(tags: string[]): Promise<LocalStory[]> {
    const start = Date.now();
    try {
      logger.info('Fetching local stories by tags', { tags });
      const stories = await this.localStoryRepository.findByTags(tags);
      logger.info('Local stories fetched successfully', { tags, count: stories.length });
      return stories;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'local_stories').observe(duration);
    }
  }

  /**
   * Creates a new local story
   * 
   * @param story - The story data (without ID and timestamps)
   * @returns The created story with ID and timestamps
   * 
   * @example
   * ```typescript
   * const newStory = await localStoryService.createStory({
   *   title: 'Community Event',
   *   content: 'A local community event happening soon',
   *   storyType: LocalStoryType.COMMUNITY,
   *   status: LocalStoryStatus.DRAFT,
   *   authorId: '123e4567-e89b-12d3-a456-426614174000'
   * });
   * ```
   */
  async createStory(story: Omit<LocalStory, 'id' | 'createdAt' | 'updatedAt'>): Promise<LocalStory> {
    const start = Date.now();
    try {
      // Validate story data
      if (!story.title || story.title.trim().length === 0) {
        logger.warn('Invalid story title', { title: story.title });
        throw new Error('Story title is required');
      }
      
      if (!story.content || story.content.trim().length === 0) {
        logger.warn('Invalid story content', { content: story.content });
        throw new Error('Story content is required');
      }
      
      // Validate location coordinates if provided
      if (story.latitude !== undefined || story.longitude !== undefined) {
        if (story.latitude === undefined || story.longitude === undefined) {
          logger.warn('Both latitude and longitude must be provided together', { latitude: story.latitude, longitude: story.longitude });
          throw new Error('Both latitude and longitude must be provided together');
        }
        
        if (story.latitude < -90 || story.latitude > 90) {
          logger.warn('Invalid latitude value', { latitude: story.latitude });
          throw new Error('Latitude must be between -90 and 90');
        }
        
        if (story.longitude < -180 || story.longitude > 180) {
          logger.warn('Invalid longitude value', { longitude: story.longitude });
          throw new Error('Longitude must be between -180 and 180');
        }
      }
      
      logger.info('Creating new local story', { title: story.title, authorId: story.authorId });
      const createdStory = await this.localStoryRepository.create(story);
      logger.info('Local story created successfully', { storyId: createdStory.id, title: story.title });
      return createdStory;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'local_stories').observe(duration);
    }
  }

  /**
   * Updates an existing local story
   * 
   * @param id - The unique identifier of the story to update
   * @param story - The partial story data to update
   * @returns The updated story
   * @throws EventNotFoundError if the story doesn't exist
   * 
   * @example
   * ```typescript
   * const updatedStory = await localStoryService.updateStory('123e4567-e89b-12d3-a456-426614174000', {
   *   title: 'Updated Community Event',
   *   content: 'An updated description'
   * });
   * ```
   */
  async updateStory(id: string, story: Partial<LocalStory>): Promise<LocalStory> {
    const start = Date.now();
    try {
      logger.info('Updating local story', { storyId: id });
      const existingStory = await this.localStoryRepository.findById(id);
      if (!existingStory) {
        logger.warn('Local story not found for update', { storyId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate location coordinates if provided
      if (story.latitude !== undefined || story.longitude !== undefined) {
        if (story.latitude === undefined || story.longitude === undefined) {
          logger.warn('Both latitude and longitude must be provided together', { latitude: story.latitude, longitude: story.longitude });
          throw new Error('Both latitude and longitude must be provided together');
        }
        
        if (story.latitude !== undefined && (story.latitude < -90 || story.latitude > 90)) {
          logger.warn('Invalid latitude value', { latitude: story.latitude });
          throw new Error('Latitude must be between -90 and 90');
        }
        
        if (story.longitude !== undefined && (story.longitude < -180 || story.longitude > 180)) {
          logger.warn('Invalid longitude value', { longitude: story.longitude });
          throw new Error('Longitude must be between -180 and 180');
        }
      }
      
      const updatedStory = await this.localStoryRepository.update(id, story);
      logger.info('Local story updated successfully', { storyId: id });
      return updatedStory;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'local_stories').observe(duration);
    }
  }

  /**
   * Deletes a local story
   * 
   * @param id - The unique identifier of the story to delete
   * @returns True if deleted, false if not found
   * @throws EventNotFoundError if the story doesn't exist
   * 
   * @example
   * ```typescript
   * const result = await localStoryService.deleteStory('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async deleteStory(id: string): Promise<boolean> {
    const start = Date.now();
    try {
      logger.info('Deleting local story', { storyId: id });
      const story = await this.localStoryRepository.findById(id);
      if (!story) {
        logger.warn('Local story not found for deletion', { storyId: id });
        throw new EventNotFoundError(id);
      }
      
      const result = await this.localStoryRepository.delete(id);
      logger.info('Local story deleted successfully', { storyId: id, result });
      return result;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('delete', 'local_stories').observe(duration);
    }
  }

  /**
   * Publishes a local story, making it visible to users
   * 
   * @param id - The unique identifier of the story to publish
   * @returns The published story
   * @throws EventNotFoundError if the story doesn't exist
   * 
   * @example
   * ```typescript
   * const publishedStory = await localStoryService.publishStory('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async publishStory(id: string): Promise<LocalStory> {
    const start = Date.now();
    try {
      logger.info('Publishing local story', { storyId: id });
      const story = await this.localStoryRepository.findById(id);
      if (!story) {
        logger.warn('Local story not found for publishing', { storyId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (story.status === LocalStoryStatus.PUBLISHED) {
        logger.info('Local story already published', { storyId: id });
        return story; // Already published
      }
      
      if (story.status === LocalStoryStatus.ARCHIVED) {
        logger.warn('Invalid status transition for publishing', { storyId: id, fromStatus: story.status });
        throw new Error(`Cannot publish an archived story`);
      }
      
      const updatedStory = await this.localStoryRepository.update(id, { status: LocalStoryStatus.PUBLISHED });
      logger.info('Local story published successfully', { storyId: id });
      return updatedStory;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'local_stories').observe(duration);
    }
  }

  /**
   * Archives a local story
   * 
   * @param id - The unique identifier of the story to archive
   * @returns The archived story
   * @throws EventNotFoundError if the story doesn't exist
   * 
   * @example
   * ```typescript
   * const archivedStory = await localStoryService.archiveStory('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async archiveStory(id: string): Promise<LocalStory> {
    const start = Date.now();
    try {
      logger.info('Archiving local story', { storyId: id });
      const story = await this.localStoryRepository.findById(id);
      if (!story) {
        logger.warn('Local story not found for archiving', { storyId: id });
        throw new EventNotFoundError(id);
      }
      
      // Validate status transition
      if (story.status === LocalStoryStatus.ARCHIVED) {
        logger.info('Local story already archived', { storyId: id });
        return story; // Already archived
      }
      
      const updatedStory = await this.localStoryRepository.update(id, { status: LocalStoryStatus.ARCHIVED });
      logger.info('Local story archived successfully', { storyId: id });
      return updatedStory;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'local_stories').observe(duration);
    }
  }
}