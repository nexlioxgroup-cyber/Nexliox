import { LocalStory, LocalStoryStatus, LocalStoryType } from '../models/LocalStory';

/**
 * Local Story Repository Interface
 * Defines the contract for local story data access operations
 */
export interface LocalStoryRepository {
  /**
   * Find a local story by its ID
   * @param id The story ID
   * @returns The story or null if not found
   */
  findById(id: string): Promise<LocalStory | null>;

  /**
   * Find published local stories by location
   * @param latitude The center latitude
   * @param longitude The center longitude
   * @param radiusInKm The radius in kilometers
   * @returns Array of stories within the specified radius
   */
  findByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<LocalStory[]>;

  /**
   * Find local stories by type
   * @param storyType The story type
   * @returns Array of stories with the specified type
   */
  findByType(storyType: LocalStoryType): Promise<LocalStory[]>;

  /**
   * Find local stories by status
   * @param status The story status
   * @returns Array of stories with the specified status
   */
  findByStatus(status: LocalStoryStatus): Promise<LocalStory[]>;

  /**
   * Find local stories by author
   * @param authorId The author user ID
   * @returns Array of stories by the author
   */
  findByAuthor(authorId: string): Promise<LocalStory[]>;

  /**
   * Find local stories by tags
   * @param tags The tags to search for
   * @returns Array of stories with matching tags
   */
  findByTags(tags: string[]): Promise<LocalStory[]>;

  /**
   * Create a new local story
   * @param story The story data (without ID and timestamps)
   * @returns The created story with ID and timestamps
   */
  create(story: Omit<LocalStory, 'id' | 'createdAt' | 'updatedAt'>): Promise<LocalStory>;

  /**
   * Update an existing local story
   * @param id The story ID
   * @param story The partial story data to update
   * @returns The updated story
   */
  update(id: string, story: Partial<LocalStory>): Promise<LocalStory>;

  /**
   * Delete a local story permanently
   * @param id The story ID
   * @returns True if deleted, false if not found
   */
  delete(id: string): Promise<boolean>;

  /**
   * Soft delete a local story (mark as deleted without removing from database)
   * @param id The story ID
   * @returns The soft deleted story
   */
  softDelete(id: string): Promise<LocalStory>;
}