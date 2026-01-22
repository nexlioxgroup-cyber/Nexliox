import { Story } from '../models';

export interface StoryRepository {
  create(story: Story): Promise<Story>;
  findById(id: string): Promise<Story | null>;
  findByUserId(userId: string): Promise<Story[]>;
  update(story: Story): Promise<Story>;
  delete(id: string): Promise<void>;
  findExpired(): Promise<Story[]>;
  deleteExpired(): Promise<number>;
  
  // Story blocking functionality
  blockStory(userId: string, storyId: string): Promise<void>;
  unblockStory(userId: string, storyId: string): Promise<void>;
  isStoryBlocked(userId: string, storyId: string): Promise<boolean>;
  
  // Functional Requirement: FR-C3 - Content Expiry
  findTemporaryStories(): Promise<Story[]>;
  
  // Functional Requirement: FR-C4 - View-Once Mode
  incrementStoryViewCount(storyId: string): Promise<void>;
  getStoryViewCount(storyId: string): Promise<number>;
  
  // Functional Requirement: FR-CF4 - Living Posts
  findStoryEvolutionHistory(storyId: string): Promise<Story[]>;
  
  // Functional Requirement: FR-PIN1 - Pinglo status updates
  findStatusUpdates(userId: string, limit?: number): Promise<Story[]>;
  
  // Functional Requirement: FR-PIX1 - Pixora stories features
  findArchivedStories(userId: string): Promise<Story[]>;
  archiveStory(storyId: string): Promise<void>;
}