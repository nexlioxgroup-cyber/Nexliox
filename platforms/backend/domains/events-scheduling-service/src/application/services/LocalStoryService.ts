import { LocalStory, LocalStoryStatus, LocalStoryType } from '../../domain/models/LocalStory';

export interface LocalStoryService {
  getStory(id: string): Promise<LocalStory | null>;
  getStoriesByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<LocalStory[]>;
  getStoriesByType(storyType: LocalStoryType): Promise<LocalStory[]>;
  getStoriesByStatus(status: LocalStoryStatus): Promise<LocalStory[]>;
  getStoriesByAuthor(authorId: string): Promise<LocalStory[]>;
  getStoriesByTags(tags: string[]): Promise<LocalStory[]>;
  createStory(story: Omit<LocalStory, 'id' | 'createdAt' | 'updatedAt'>): Promise<LocalStory>;
  updateStory(id: string, story: Partial<LocalStory>): Promise<LocalStory>;
  deleteStory(id: string): Promise<boolean>;
  publishStory(id: string): Promise<LocalStory>;
  archiveStory(id: string): Promise<LocalStory>;
}